import { MockRoute } from '@/domain/entities/MockRoute';
import { MockRule } from '@/domain/entities/MockRule';
import { NotFoundError, UnauthorizedError } from '@/domain/errors';
import { CollectionRepository } from '@/ports/repositories/CollectionRepository';
import { MockRouteRepository } from '@/ports/repositories/MockRouteRepository';
import { MockRuleRepository } from '@/ports/repositories/MockRuleRepository';

export class GenerateSwaggerUseCase {
  constructor(
    private collectionRepository: CollectionRepository,
    private mockRouteRepository: MockRouteRepository,
    private mockRuleRepository: MockRuleRepository
  ) {}

  async execute(collectionId: string, userId?: string): Promise<object> {
    const collection = await this.collectionRepository.findById(collectionId);
    if (!collection) {
      throw new NotFoundError('Collection not found');
    }

    if (collection.isPrivate && collection.ownerId !== userId) {
      throw new UnauthorizedError(
        'Not authorized to view swagger for this collection'
      );
    }

    const routes =
      await this.mockRouteRepository.findByCollection(collectionId);
    const routeIds = routes.map(r => r.id);
    const rules = await this.mockRuleRepository.findByRoutes(routeIds);

    const paths: any = {};

    for (const route of routes) {
      if (!route.enabled) continue;

      const routeRules = rules.filter(r => r.routeId === route.id);
      const swaggerPath = this.generateSwaggerPath(route, routeRules);

      if (!paths[route.path]) {
        paths[route.path] = {};
      }

      paths[route.path][route.method.toLowerCase()] = swaggerPath;
    }

    return {
      openapi: '3.0.0',
      info: {
        title: collection.name,
        version: '1.0.0',
        description: `API documentation for ${collection.name} mocks`,
      },
      paths,
    };
  }

  private generateSwaggerPath(route: MockRoute, rules: MockRule[]): any {
    const responses: any = {};

    // Group responses by status code to collect all examples
    const responsesByStatus: {
      [status: string]: { descriptions: string[]; examples: any[] };
    } = {};

    // Add main route response
    if (!responsesByStatus[route.status]) {
      responsesByStatus[route.status] = { descriptions: [], examples: [] };
    }
    for (const rule of rules) {
      if (!rule.enabled) continue;

      if (!responsesByStatus[rule.status]) {
        responsesByStatus[rule.status] = { descriptions: [], examples: [] };
      }
      responsesByStatus[rule.status].descriptions.push(
        rule.name || 'Rule response'
      );
      responsesByStatus[rule.status].examples.push({
        name: rule.name
          ? rule.name.toLowerCase().replace(/\s+/g, '_')
          : `rule_${rule.id}`,
        summary: rule.name || 'Rule response',
        value: this.parseJsonSafely(rule.bodyTemplate, {}),
      });
    }

    // Build responses with all examples
    for (const [status, data] of Object.entries(responsesByStatus)) {
      const firstExample = data.examples[0];
      const schema = this.generateSchemaFromTemplate(
        typeof firstExample.value === 'string'
          ? firstExample.value
          : JSON.stringify(firstExample.value)
      );

      responses[status] = {
        description: data.descriptions.join(', '),
        content: {
          'application/json': {
            schema,
            examples: data.examples.reduce((acc, example) => {
              acc[example.name] = {
                summary: example.summary,
                value: example.value,
              };
              return acc;
            }, {} as any),
          },
        },
      };
    }

    return {
      summary: `${route.method} ${route.path}`,
      description: `Mock endpoint`,
      responses,
      tags: ['Mocks'],
    };
  }

  private generateSchemaFromTemplate(template: string): any {
    const example = this.parseJsonSafely(template, {});
    return this.generateSchemaFromExample(example);
  }

  private generateSchemaFromExample(example: any): any {
    if (example === null) return { type: 'null' };
    if (typeof example === 'string') return { type: 'string' };
    if (typeof example === 'number') return { type: 'number' };
    if (typeof example === 'boolean') return { type: 'boolean' };
    if (Array.isArray(example)) {
      return {
        type: 'array',
        items:
          example.length > 0
            ? this.generateSchemaFromExample(example[0])
            : { type: 'object' },
      };
    }
    if (typeof example === 'object') {
      const properties: any = {};
      for (const [key, value] of Object.entries(example)) {
        properties[key] = this.generateSchemaFromExample(value);
      }
      return { type: 'object', properties };
    }
    return { type: 'object' };
  }

  private parseJsonSafely(jsonString: string, fallback: any): any {
    try {
      return JSON.parse(jsonString);
    } catch {
      return fallback;
    }
  }
}

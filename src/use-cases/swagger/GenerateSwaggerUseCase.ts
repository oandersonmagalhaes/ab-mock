import { MockRoute } from '@/domain/entities/MockRoute';
import { MockRule } from '@/domain/entities/MockRule';
import { CollectionRepository } from '@/ports/repositories/CollectionRepository';
import { MockRouteRepository } from '@/ports/repositories/MockRouteRepository';
import { MockRuleRepository } from '@/ports/repositories/MockRuleRepository';

export class GenerateSwaggerUseCase {
  constructor(
    private collectionRepository: CollectionRepository,
    private mockRouteRepository: MockRouteRepository,
    private mockRuleRepository: MockRuleRepository
  ) {}

  async execute(collectionId: string): Promise<object> {
    const collection = await this.collectionRepository.findById(collectionId);
    if (!collection) {
      throw new Error('Collection not found');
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

    responses[route.status] = {
      description: `Default response`,
      content: {
        'application/json': {
          schema: this.generateSchemaFromTemplate(route.bodyTemplate),
          example: this.parseJsonSafely(route.bodyTemplate, {}),
        },
      },
    };

    for (const rule of rules) {
      if (!rule.enabled) continue;

      responses[rule.status] = {
        description: rule.name || 'Rule response',
        content: {
          'application/json': {
            schema: this.generateSchemaFromTemplate(rule.bodyTemplate),
            example: this.parseJsonSafely(rule.bodyTemplate, {}),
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

import { MockMatcher } from '@/domain/services/MockMatcher';
import { TemplateRenderer } from '@/domain/services/TemplateRenderer';
import { MockRequest } from '@/domain/value-objects/MatchResult';
import { MockResponse } from '@/domain/value-objects/MockResponse';
import { MockRouteRepository } from '@/ports/repositories/MockRouteRepository';
import { MockRuleRepository } from '@/ports/repositories/MockRuleRepository';

export class ProcessMockRequestUseCase {
  constructor(
    private mockRouteRepository: MockRouteRepository,
    private mockRuleRepository: MockRuleRepository,
    private mockMatcher: MockMatcher,
    private templateRenderer: TemplateRenderer
  ) {}

  async execute(request: MockRequest): Promise<MockResponse | null> {
    const routes = await this.mockRouteRepository.findEnabled();
    const routeIds = routes.map(r => r.id);
    const rules = await this.mockRuleRepository.findByRoutes(routeIds);

    const match = this.mockMatcher.findMatchingMock(routes, rules, request);
    if (!match) {
      return null;
    }

    const config = match.rule || match.route;

    const context = {
      request: {
        method: request.method,
        path: request.path,
        headers: request.headers,
        body: request.body,
        query: request.query,
      },
      params: match.params,
      now: new Date().toISOString(),
    };

    const headers = this.parseJsonSafely(config.headersJson, {});

    const body = this.templateRenderer.render(config.bodyTemplate, context);

    return MockResponse.create({
      status: config.status,
      headers,
      body,
      delayMs: config.delayMs,
    });
  }

  private parseJsonSafely(jsonString: string, fallback: any): any {
    try {
      return JSON.parse(jsonString);
    } catch {
      return fallback;
    }
  }
}

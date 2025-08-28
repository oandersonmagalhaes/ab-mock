import { MockRoute } from '../entities/MockRoute';
import { MockRule } from '../entities/MockRule';
import { MockRequest } from '../value-objects/MatchResult';
import { PathMatcher } from './PathMatcher';
import { RuleEvaluator } from './RuleEvaluator';

export class MockMatcher {
  constructor(
    private pathMatcher: PathMatcher,
    private ruleEvaluator: RuleEvaluator
  ) {}

  findMatchingMock(
    routes: MockRoute[],
    rules: MockRule[],
    request: MockRequest
  ): {
    route: MockRoute;
    rule?: MockRule;
    params: Record<string, string>;
  } | null {
    for (const route of routes) {
      if (!route.enabled || route.method !== request.method) {
        continue;
      }

      const matchResult = this.pathMatcher.match(route.path, request.path);
      if (!matchResult.ok) {
        continue;
      }

      // Find matching rule for this route
      const routeRules = rules
        .filter(r => r.routeId === route.id && r.enabled)
        .sort((a, b) => a.order - b.order);

      const matchingRule = routeRules.find(rule =>
        this.ruleEvaluator.evaluate(rule, request, matchResult.params)
      );

      return {
        route,
        rule: matchingRule,
        params: matchResult.params,
      };
    }

    return null;
  }
}

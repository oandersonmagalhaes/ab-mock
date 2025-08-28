import { MockRule } from '../entities/MockRule';
import { MockRequest } from '../value-objects/MatchResult';
import { matchWhen } from '@/lib/conditions';

export class RuleEvaluator {
  evaluate(
    rule: MockRule,
    request: MockRequest,
    params: Record<string, string> = {}
  ): boolean {
    if (!rule.enabled) {
      return false;
    }

    const context = {
      params,
      query: request.query || {},
      headers: request.headers,
      body: request.body,
    };

    const result = matchWhen(rule.whenJson, context);

    return result;
  }
}

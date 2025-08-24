import { MockRule } from '../entities/MockRule';
import { MockRequest } from '../value-objects/MatchResult';

export class RuleEvaluator {
  evaluate(rule: MockRule, request: MockRequest): boolean {
    if (!rule.enabled) {
      return false;
    }

    try {
      const conditions = JSON.parse(rule.whenJson);
      return this.evaluateConditions(conditions, request);
    } catch {
      // If rule conditions are invalid, consider it as not matching
      return false;
    }
  }

  private evaluateConditions(conditions: any, request: MockRequest): boolean {
    // Empty conditions match everything
    if (!conditions || Object.keys(conditions).length === 0) {
      return true;
    }

    // Evaluate header conditions
    if (conditions.headers) {
      for (const [headerName, expectedValue] of Object.entries(
        conditions.headers
      )) {
        const actualValue = request.headers[headerName.toLowerCase()];
        if (actualValue !== expectedValue) {
          return false;
        }
      }
    }

    // Evaluate query conditions
    if (conditions.query) {
      for (const [queryParam, expectedValue] of Object.entries(
        conditions.query
      )) {
        const actualValue = request.query?.[queryParam];
        if (actualValue !== expectedValue) {
          return false;
        }
      }
    }

    // Evaluate body conditions (simple equality check)
    if (conditions.body) {
      const requestBodyStr =
        typeof request.body === 'string'
          ? request.body
          : JSON.stringify(request.body);
      const expectedBodyStr =
        typeof conditions.body === 'string'
          ? conditions.body
          : JSON.stringify(conditions.body);

      if (requestBodyStr !== expectedBodyStr) {
        return false;
      }
    }

    return true;
  }
}

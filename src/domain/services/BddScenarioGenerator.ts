import { RuleData, WhenConditions, CONDITION_OPERATORS } from '@/types/rule';

export class BddScenarioGenerator {
  private rule: RuleData;

  constructor(rule: RuleData) {
    this.rule = rule;
  }

  generate(): string {
    let scenario = `Scenario: ${this.rule.name || 'Unnamed rule'}\n`;

    scenario += this.generateWhenConditions();
    scenario += this.generateThenConditions();

    return scenario;
  }

  private generateWhenConditions(): string {
    try {
      const whenConditions = JSON.parse(
        this.rule.whenJson || '{}'
      ) as WhenConditions;
      const conditions: string[] = [];

      this.addParamConditions(whenConditions.params, conditions);
      this.addHeaderConditions(whenConditions.headers, conditions);
      this.addQueryConditions(whenConditions.query, conditions);
      this.addBodyConditions(whenConditions.body, conditions);

      if (conditions.length === 0) {
        return '  When no conditions are specified\n';
      }

      // Format conditions with proper "When... And..." structure
      return this.formatConditionsWithAndOperators(conditions);
    } catch (error) {
      const errorMsg =
        error instanceof Error ? error.message : 'Invalid JSON format';
      return `  When invalid JSON in whenJson (${errorMsg})\n`;
    }
  }

  private formatConditionsWithAndOperators(conditions: string[]): string {
    if (conditions.length === 0) return '';

    const formattedConditions = conditions.map((condition, index) => {
      // First condition uses "When", subsequent conditions use "And"
      const prefix = index === 0 ? 'When' : 'And';
      // Remove the existing "When" prefix and replace with appropriate prefix
      const conditionText = condition.replace(/^\s*When\s+/, '');
      return `  ${prefix} ${conditionText}`;
    });

    return formattedConditions.join('\n') + '\n';
  }

  private addParamConditions(
    params: Record<string, any> | undefined,
    conditions: string[]
  ): void {
    if (!params) return;

    Object.entries(params).forEach(([key, value]) => {
      if (typeof value === 'object' && value !== null) {
        Object.entries(value).forEach(([operator, operatorValue]) => {
          const operatorText =
            CONDITION_OPERATORS[operator] || `has operator ${operator}`;
          conditions.push(
            `params.${key} ${operatorText} "${String(operatorValue)}"`
          );
        });
      } else {
        conditions.push(`params.${key} is equal to "${String(value)}"`);
      }
    });
  }

  private addHeaderConditions(
    headers: Record<string, any> | undefined,
    conditions: string[]
  ): void {
    if (!headers) return;

    Object.entries(headers).forEach(([key, value]) => {
      if (typeof value === 'object' && value !== null) {
        Object.entries(value).forEach(([operator, operatorValue]) => {
          const operatorText =
            CONDITION_OPERATORS[operator] || `has operator ${operator}`;
          conditions.push(
            `header.${key} ${operatorText} "${String(operatorValue)}"`
          );
        });
      } else {
        conditions.push(`header.${key} is equal to "${String(value)}"`);
      }
    });
  }

  private addQueryConditions(
    query: Record<string, any> | undefined,
    conditions: string[]
  ): void {
    if (!query) return;

    Object.entries(query).forEach(([key, value]) => {
      if (typeof value === 'object' && value !== null) {
        Object.entries(value).forEach(([operator, operatorValue]) => {
          const operatorText =
            CONDITION_OPERATORS[operator] || `has operator ${operator}`;
          conditions.push(
            `query.${key} ${operatorText} "${String(operatorValue)}"`
          );
        });
      } else {
        conditions.push(`query.${key} is equal to "${String(value)}"`);
      }
    });
  }

  private addBodyConditions(
    body: Record<string, any> | undefined,
    conditions: string[]
  ): void {
    if (!body) return;

    Object.entries(body).forEach(([key, value]) => {
      if (typeof value === 'object' && value !== null) {
        Object.entries(value).forEach(([operator, operatorValue]) => {
          const operatorText =
            CONDITION_OPERATORS[operator] || `has operator ${operator}`;
          conditions.push(
            `body.${key} ${operatorText} "${String(operatorValue)}"`
          );
        });
      } else {
        conditions.push(`body.${key} is equal to "${String(value)}"`);
      }
    });
  }

  private generateThenConditions(): string {
    if (this.rule.proxyEnabled && this.rule.proxyURL) {
      let proxyConditions = `  Then proxy the information to "${this.rule.proxyURL}"\n`;
      proxyConditions += `  And ignore status code and mocked response\n`;
      proxyConditions += `  And forward original request data\n`;

      if (this.rule.delayMs && this.rule.delayMs > 0) {
        proxyConditions += `  And delay ${this.rule.delayMs}ms before proxying\n`;
      }

      return proxyConditions;
    }

    let thenConditions = `  Then it will return status ${this.rule.status ?? 200}\n`;

    if (this.rule.showHeaders !== false) {
      thenConditions += this.generateHeadersThen();
    }

    if (
      this.rule.showBody !== false &&
      this.rule.bodyTemplate &&
      this.rule.bodyTemplate !== '{}'
    ) {
      thenConditions += `  And body template: ${this.rule.bodyTemplate}\n`;
    }

    if (this.rule.delayMs && this.rule.delayMs > 0) {
      thenConditions += `  And delay ${this.rule.delayMs}ms\n`;
    }

    return thenConditions;
  }

  private generateHeadersThen(): string {
    try {
      const headers = JSON.parse(this.rule.headersJson || '{}');
      if (Object.keys(headers).length > 0) {
        return `  And headers ${JSON.stringify(headers)}\n`;
      }
    } catch (error) {
      if (this.rule.headersJson && this.rule.headersJson !== '{}') {
        const errorMsg =
          error instanceof Error ? error.message : 'Invalid JSON format';
        return `  And invalid headers JSON (${errorMsg})\n`;
      }
    }
    return '';
  }
}

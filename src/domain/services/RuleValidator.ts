export class RuleValidator {
  static validateRuleData(data: {
    name?: string;
    whenJson?: string;
    status?: number;
    delayMs?: number;
    headersJson?: string;
    bodyTemplate?: string;
  }): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (data.status !== undefined) {
      if (data.status < 100 || data.status > 599) {
        errors.push('Status must be a valid HTTP status code (100-599)');
      }
    }

    if (data.delayMs !== undefined) {
      if (data.delayMs < 0 || data.delayMs > 30000) {
        errors.push('Delay must be between 0 and 30000 milliseconds');
      }
    }

    if (data.whenJson) {
      try {
        JSON.parse(data.whenJson);
      } catch {
        errors.push('whenJson must be valid JSON');
      }
    }

    if (data.headersJson) {
      try {
        const headers = JSON.parse(data.headersJson);
        if (typeof headers !== 'object' || Array.isArray(headers)) {
          errors.push('headersJson must be a valid JSON object');
        }
      } catch {
        errors.push('headersJson must be valid JSON');
      }
    }

    if (data.bodyTemplate) {
      try {
        JSON.parse(data.bodyTemplate);
      } catch {}
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}

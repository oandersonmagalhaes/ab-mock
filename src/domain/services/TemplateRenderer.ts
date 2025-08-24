export class TemplateRenderer {
  render(template: string, context: Record<string, any>): string {
    let result = template;

    const templateRegex = /\{\{([^}]+)\}\}/g;
    result = result.replace(templateRegex, (match, variablePath) => {
      const value = this.getNestedValue(context, variablePath.trim());
      return value !== undefined ? String(value) : match;
    });

    return result;
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : undefined;
    }, obj);
  }
}

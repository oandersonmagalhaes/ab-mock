import { RuleData, WhenConditions, CONDITION_OPERATORS } from '@/types/rule';

interface HumanizedConditionsProps {
  rule: RuleData;
}

export function HumanizedConditions({ rule }: HumanizedConditionsProps) {
  try {
    const whenConditions = JSON.parse(rule.whenJson || '{}') as WhenConditions;
    const conditions: string[] = [];

    addConditionsForType(whenConditions.params, 'params', conditions);
    addConditionsForType(whenConditions.headers, 'header', conditions);
    addConditionsForType(whenConditions.query, 'query', conditions);
    addConditionsForType(whenConditions.body, 'body', conditions);

    const formattedConditions = formatConditionsWithAndOperators(conditions);

    return formattedConditions.length > 0 ? (
      <div className="space-y-1">
        {formattedConditions.map((condition: string, index: number) => (
          <div key={index} className="italic">
            {condition}
          </div>
        ))}
      </div>
    ) : (
      <div className="italic opacity-60">When no conditions are specified</div>
    );
  } catch (error) {
    return (
      <div className="text-red-400 space-y-2">
        <div className="font-medium">❌ Invalid JSON in whenJson</div>
        <div className="text-sm opacity-80">
          Error:{' '}
          {error instanceof Error ? error.message : 'Invalid JSON format'}
        </div>
        <div className="text-xs opacity-60 bg-red-900/20 p-2 rounded border border-red-700">
          <div className="font-medium mb-1">Current JSON:</div>
          <pre className="whitespace-pre-wrap break-all">
            {rule.whenJson || '{}'}
          </pre>
        </div>
        <div className="text-xs opacity-60">
          Please fix the JSON syntax in the Rules tab to see humanized
          conditions.
        </div>
      </div>
    );
  }
}

function addConditionsForType(
  conditionData: Record<string, any> | undefined,
  prefix: string,
  conditions: string[]
): void {
  if (!conditionData) return;

  Object.entries(conditionData).forEach(([key, value]) => {
    if (typeof value === 'object' && value !== null) {
      Object.entries(value).forEach(([operator, operatorValue]) => {
        const operatorText =
          CONDITION_OPERATORS[operator] || `has operator ${operator}`;

        conditions.push(
          `${prefix}.${key} ${operatorText} "${String(operatorValue)}"`
        );
      });
    } else {
      conditions.push(`${prefix}.${key} is equal to "${String(value)}"`);
    }
  });
}

function formatConditionsWithAndOperators(conditions: string[]): string[] {
  if (conditions.length === 0) return [];

  return conditions.map((condition, index) => {
    if (index === 0) {
      return `When ${condition}`;
    } else {
      return `And ${condition}`;
    }
  });
}

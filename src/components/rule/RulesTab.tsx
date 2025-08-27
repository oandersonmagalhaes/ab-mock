import { CodeEditor } from '../CodeEditor';
import { RuleData } from '@/types/rule';

interface RulesTabProps {
  rule: RuleData;
  onChange: (updates: Partial<RuleData>) => void;
}

export function RulesTab({ rule, onChange }: RulesTabProps) {
  return (
    <div>
      <div className="text-xs opacity-70 mb-1">Rules (JSON)</div>
      <CodeEditor
        language="json"
        height={160}
        value={rule.whenJson || '{}'}
        onChange={v => onChange({ whenJson: v })}
      />
      <div className="text-[11px] opacity-60 mt-1">
        Ex.:{' '}
        {
          '{ "params": {"id":"123"}, "headers":{"authorization":{"$ne":"Bearer 123"}} }'
        }
      </div>
    </div>
  );
}

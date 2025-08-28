'use client';

import { RuleEditorProps } from '@/types/rule';
import { useRuleState } from '@/hooks/useRuleState';
import { RuleHeader } from './rule/RuleHeader';
import { RulesTab } from './rule/RulesTab';
import { ResponseTab } from './rule/ResponseTab';
import { HumanizeTab } from './rule/HumanizeTab';
import { Tabs } from './Tabs';
import { CurlExamples } from './CurlExamples';
import { CurlHttpMethod } from '@/lib/curl';

export function RuleEditor({
  rule,
  routeMethod,
  routePath,
  collectionId,
  selected,
  index,
  onSelect,
  onChange,
  onDelete,
}: RuleEditorProps) {
  const {
    rule: localRule,
    updateRule,
    updateName,
    toggleEnabled,
  } = useRuleState(rule, onChange);

  return (
    <div
      className={`border rounded-xl bg-zinc-800/50 backdrop-blur ${
        selected ? ' border-emerald-900' : ' border-zinc-700'
      }`}
    >
      <RuleHeader
        rule={localRule}
        index={index}
        onSelect={onSelect}
        onNameChange={updateName}
        onToggleEnabled={toggleEnabled}
        onDelete={onDelete}
      />

      {selected && (
        <div className="p-3 pt-0">
          <Tabs
            tabs={[
              {
                label: 'Rules',
                content: <RulesTab rule={localRule} onChange={updateRule} />,
              },
              {
                label: 'Response',
                content: <ResponseTab rule={localRule} onChange={updateRule} />,
              },
              {
                label: 'cURL',
                content: (
                  <CurlExamples
                    collectionId={collectionId}
                    method={routeMethod as CurlHttpMethod}
                    path={routePath}
                    whenJson={localRule.whenJson || '{}'}
                  />
                ),
              },
              {
                label: 'Humanize',
                content: <HumanizeTab rule={localRule} onChange={updateRule} />,
              },
            ]}
          />
        </div>
      )}
    </div>
  );
}

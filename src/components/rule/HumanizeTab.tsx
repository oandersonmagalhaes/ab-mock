import { RuleData } from '@/types/rule';
import { BddScenarioGenerator } from '@/domain/services/BddScenarioGenerator';
import { HumanizedConditions } from './HumanizedConditions';
import { useCallback } from 'react';

interface HumanizeTabProps {
  rule: RuleData;
  onChange: (updates: Partial<RuleData>) => void;
}

export function HumanizeTab({ rule, onChange }: HumanizeTabProps) {
  const handleCopyScenario = useCallback(() => {
    const generator = new BddScenarioGenerator(rule);
    const scenarioText = generator.generate();
    navigator.clipboard.writeText(scenarioText);
  }, [rule]);

  return (
    <div className="space-y-3">
      <HumanizeTabHeader rule={rule} onChange={onChange} />
      <ScenarioDisplay rule={rule} onCopyScenario={handleCopyScenario} />
      <div className="text-[11px] opacity-60 mt-2">
        This is a human-readable representation of your rule configuration in
        BDD (Behavior Driven Development) format.
      </div>
    </div>
  );
}

interface HumanizeTabHeaderProps {
  rule: RuleData;
  onChange: (updates: Partial<RuleData>) => void;
}

function HumanizeTabHeader({ rule, onChange }: HumanizeTabHeaderProps) {
  const handleShowHeadersChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange({ showHeaders: e.target.checked });
    },
    [onChange]
  );

  const handleShowBodyChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange({ showBody: e.target.checked });
    },
    [onChange]
  );

  return (
    <div className="flex items-center justify-between mb-2">
      <div className="text-xs opacity-70">BDD Scenario</div>
      <div className="flex items-center gap-3 text-xs">
        <label className="flex items-center gap-1 cursor-pointer">
          <input
            type="checkbox"
            checked={rule.showHeaders !== false}
            onChange={handleShowHeadersChange}
            className="w-3 h-3"
          />
          Show Headers
        </label>
        <label className="flex items-center gap-1 cursor-pointer">
          <input
            type="checkbox"
            checked={rule.showBody !== false}
            onChange={handleShowBodyChange}
            className="w-3 h-3"
          />
          Show Body
        </label>
      </div>
    </div>
  );
}

interface ScenarioDisplayProps {
  rule: RuleData;
  onCopyScenario: () => void;
}

function ScenarioDisplay({ rule, onCopyScenario }: ScenarioDisplayProps) {
  return (
    <div className="bg-zinc-950 border border-zinc-700 rounded p-3 font-mono text-sm text-zinc-300 relative">
      <CopyButton onClick={onCopyScenario} />
      <div className="font-bold mb-2">
        Scenario: {rule.name || 'Unnamed rule'}
      </div>
      <div className="space-y-1">
        <HumanizedConditions rule={rule} />
      </div>
      <ScenarioThenSection rule={rule} />
    </div>
  );
}

function CopyButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="absolute top-2 right-2 p-1 text-zinc-500 hover:text-zinc-300 transition-colors"
      title="Copy scenario to clipboard"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-4 w-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
        />
      </svg>
    </button>
  );
}

interface ScenarioThenSectionProps {
  rule: RuleData;
}

function ScenarioThenSection({ rule }: ScenarioThenSectionProps) {
  if (rule.proxyEnabled && rule.proxyURL) {
    return (
      <div className="mt-3">
        <div>Then it will proxy to "{rule.proxyURL}"</div>
      </div>
    );
  }

  return (
    <div className="mt-3 space-y-1">
      <div>Then it will return status {rule.status ?? 200}</div>
      <HeadersDisplay rule={rule} />
      <BodyDisplay rule={rule} />
      <DelayDisplay rule={rule} />
    </div>
  );
}

function HeadersDisplay({ rule }: { rule: RuleData }) {
  if (rule.showHeaders === false) return null;

  try {
    const headers = JSON.parse(rule.headersJson || '{}');
    return Object.keys(headers).length > 0 ? (
      <div>And headers {JSON.stringify(headers)}</div>
    ) : null;
  } catch (error) {
    return rule.headersJson && rule.headersJson !== '{}' ? (
      <div className="text-red-400">
        And invalid headers JSON:{' '}
        {error instanceof Error ? error.message : 'Invalid JSON format'}
      </div>
    ) : null;
  }
}

function BodyDisplay({ rule }: { rule: RuleData }) {
  if (
    rule.showBody !== false &&
    rule.bodyTemplate &&
    rule.bodyTemplate !== '{}'
  ) {
    return <div>And body template: {rule.bodyTemplate}</div>;
  }
  return null;
}

function DelayDisplay({ rule }: { rule: RuleData }) {
  if (rule.delayMs && rule.delayMs > 0) {
    return <div>And delay {rule.delayMs}ms</div>;
  }
  return null;
}

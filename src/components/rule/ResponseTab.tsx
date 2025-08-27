import { CodeEditor } from '../CodeEditor';
import { RuleData } from '@/types/rule';

interface ResponseTabProps {
  rule: RuleData;
  onChange: (updates: Partial<RuleData>) => void;
}

export function ResponseTab({ rule, onChange }: ResponseTabProps) {
  return (
    <>
      <ProxySection rule={rule} onChange={onChange} />
      <ResponseSection rule={rule} onChange={onChange} />
    </>
  );
}

interface ProxySection {
  rule: RuleData;
  onChange: (updates: Partial<RuleData>) => void;
}

function ProxySection({ rule, onChange }: ProxySection) {
  return (
    <div className="flex flex-col gap-2 mb-2">
      <label className="text-xs opacity-70 mr-2 flex cursor-pointer">
        <input
          type="checkbox"
          checked={rule.proxyEnabled}
          onChange={e => onChange({ proxyEnabled: e.target.checked })}
          className="mr-1"
        />
        Enabled Proxy
      </label>
      <label
        className={`text-xs ${rule.proxyEnabled ? 'opacity-100' : 'opacity-20'}`}
      >
        Proxy
        <input
          type="url"
          className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1"
          value={rule.proxyURL || ''}
          placeholder="https://example.com"
          onChange={e => onChange({ proxyURL: e.target.value })}
          disabled={!rule.proxyEnabled}
        />
      </label>
    </div>
  );
}

interface ResponseSectionProps {
  rule: RuleData;
  onChange: (updates: Partial<RuleData>) => void;
}

function ResponseSection({ rule, onChange }: ResponseSectionProps) {
  const isProxyEnabled = rule.proxyEnabled;

  return (
    <div>
      {isProxyEnabled && (
        <div className="mb-4 p-3 bg-blue-900/20 border border-blue-600/30 rounded text-sm text-blue-200">
          <div className="font-medium mb-1">🔄 Proxy Mode Active</div>
          <div className="text-xs opacity-80">
            Proxy will forward requests to "{rule.proxyURL}". Status code and
            mocked response data below are ignored.
          </div>
        </div>
      )}
      <div className={`${isProxyEnabled ? 'opacity-20' : 'opacity-100'}`}>
        <div className="grid grid-cols-2 gap-3">
          <StatusField
            rule={rule}
            onChange={onChange}
            disabled={isProxyEnabled}
          />
          <DelayField
            rule={rule}
            onChange={onChange}
            disabled={isProxyEnabled}
          />
          <HeadersField
            rule={rule}
            onChange={onChange}
            disabled={isProxyEnabled}
          />
          <BodyField
            rule={rule}
            onChange={onChange}
            disabled={isProxyEnabled}
          />
        </div>
      </div>
    </div>
  );
}

interface FieldProps {
  rule: RuleData;
  onChange: (updates: Partial<RuleData>) => void;
  disabled?: boolean;
}

function StatusField({ rule, onChange, disabled }: FieldProps) {
  return (
    <label className="text-xs opacity-70">
      Status
      <input
        type="number"
        className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1"
        value={rule.status ?? 200}
        onChange={e => onChange({ status: parseInt(e.target.value, 10) })}
        disabled={disabled}
      />
    </label>
  );
}

function DelayField({ rule, onChange, disabled }: FieldProps) {
  return (
    <label className="text-xs opacity-70">
      Delay (ms)
      <input
        type="number"
        className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1"
        value={rule.delayMs ?? 0}
        onChange={e =>
          onChange({
            delayMs: parseInt(e.target.value, 10) || 0,
          })
        }
        disabled={disabled}
      />
    </label>
  );
}

function HeadersField({ rule, onChange, disabled }: FieldProps) {
  return (
    <div className="col-span-2">
      <div className="text-xs opacity-70 mb-1">Headers (JSON)</div>
      <CodeEditor
        language="json"
        height={120}
        value={rule.headersJson || '{}'}
        onChange={v => onChange({ headersJson: v })}
        disabled={disabled}
      />
    </div>
  );
}

function BodyField({ rule, onChange, disabled }: FieldProps) {
  return (
    <div className="col-span-2">
      <div className="text-xs opacity-70 mb-1">Body Template (Handlebars)</div>
      <CodeEditor
        language="handlebars"
        height={180}
        value={rule.bodyTemplate || '{}'}
        onChange={v => onChange({ bodyTemplate: v })}
        disabled={disabled}
      />
    </div>
  );
}

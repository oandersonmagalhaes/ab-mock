import { RuleData } from '@/types/rule';
import { FiAnchor } from 'react-icons/fi';
import { MdDragIndicator } from 'react-icons/md';

interface RuleHeaderProps {
  rule: RuleData;
  index: number;
  onSelect: () => void;
  onNameChange: (name: string) => void;
  onToggleEnabled: () => void;
  onDelete: () => void;
}

export function RuleHeader({
  rule,
  index,
  onSelect,
  onNameChange,
  onToggleEnabled,
  onDelete,
}: RuleHeaderProps) {
  const canDelete = index > 0;

  return (
    <div
      className={`flex items-center gap-2 px-3 py-2 cursor-pointer select-none ${
        rule.enabled ? 'opacity-100' : 'opacity-50'
      }`}
      title="Click to expand/collapse. Drag to reorder."
      onClick={onSelect}
      draggable={false}
    >
      <div className="cursor-grab pr-2 text-zinc-500">
        <MdDragIndicator />
      </div>
      <FiAnchor
        title="Proxy Enabled/Disabled"
        className={`text-${
          rule.proxyEnabled && rule.proxyURL && rule.proxyURL.length > 0
            ? 'emerald'
            : 'zinc'
        }-600`}
      />
      <input
        className="bg-transparent border border-zinc-700 focus:outline-emerald-700 rounded px-2 py-1 flex-1"
        value={rule.name || ''}
        onChange={e => onNameChange(e.target.value)}
        onClick={e => e.stopPropagation()}
        placeholder="Rule name"
      />
      <div
        className="text-xs flex items-center gap-2 ml-2"
        onClick={e => e.stopPropagation()}
      >
        <ToggleSwitch
          enabled={rule.enabled}
          onToggle={onToggleEnabled}
          label={rule.enabled ? 'Enabled' : 'Disabled'}
        />
      </div>
      <DeleteButton canDelete={canDelete} onDelete={onDelete} />
    </div>
  );
}

interface ToggleSwitchProps {
  enabled?: boolean;
  onToggle: () => void;
  label: string;
}

function ToggleSwitch({ enabled = false, onToggle, label }: ToggleSwitchProps) {
  return (
    <>
      <button
        type="button"
        role="switch"
        aria-checked={!!enabled}
        title={label}
        onClick={e => {
          e.stopPropagation();
          onToggle();
        }}
        className={`relative inline-flex h-6 w-8 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-600/50 ${
          enabled ? 'bg-emerald-600' : 'bg-zinc-700'
        }`}
      >
        <span
          className={`relative inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
            enabled ? 'translate-x-0' : 'translate-x-3'
          }`}
        >
          <CheckIcon enabled={enabled} />
          <XIcon enabled={enabled} />
        </span>
      </button>
      <span className="select-none inline-block w-16 text-center">{label}</span>
    </>
  );
}

function CheckIcon({ enabled }: { enabled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`absolute inset-0 m-auto h-3.5 w-3.5 text-emerald-600 transition-opacity ${
        enabled ? 'opacity-100' : 'opacity-0'
      }`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

function XIcon({ enabled }: { enabled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`absolute inset-0 m-auto h-3.5 w-3.5 text-zinc-500 transition-opacity ${
        enabled ? 'opacity-0' : 'opacity-100'
      }`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}

interface DeleteButtonProps {
  canDelete: boolean;
  onDelete: () => void;
}

function DeleteButton({ canDelete, onDelete }: DeleteButtonProps) {
  return (
    <button
      onClick={e => {
        e.stopPropagation();
        if (canDelete) {
          onDelete();
        }
      }}
      className="ml-2 rounded p-1"
      disabled={!canDelete}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className={`h-5 w-5 ${
          canDelete
            ? 'text-red-600 hover:text-red-400'
            : 'text-zinc-600 cursor-not-allowed'
        }`}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673A2.25 2.25 0 0 1 15.917 21.75H8.083a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201V5.25m7.5 0a48.667 48.667 0 0 0-7.5 0"
        />
      </svg>
    </button>
  );
}

import { Plus, Trash2 } from 'lucide-react';
import type { KeyValuePair } from '../../types';

interface Props {
  pairs: KeyValuePair[];
  onChange: (id: string, field: keyof Omit<KeyValuePair, 'id'>, value: string | boolean) => void;
  onAdd: () => void;
  onRemove: (id: string) => void;
  keyPlaceholder?: string;
  valuePlaceholder?: string;
  keyOptions?: string[];
}

export function KeyValueEditor({ pairs, onChange, onAdd, onRemove, keyPlaceholder = 'Key', valuePlaceholder = 'Value', keyOptions }: Props) {
  return (
    <div className="flex flex-col gap-1 p-2">
      <div className="grid grid-cols-[20px_1fr_1fr_24px] gap-1 text-xs text-gray-500 font-medium px-1 mb-0.5">
        <span />
        <span>{keyPlaceholder}</span>
        <span>{valuePlaceholder}</span>
        <span />
      </div>
      {pairs.map((pair) => (
        <div key={pair.id} className="grid grid-cols-[20px_1fr_1fr_24px] gap-1 items-center group">
          <input
            type="checkbox"
            checked={pair.enabled}
            onChange={(e) => onChange(pair.id, 'enabled', e.target.checked)}
            className="w-3.5 h-3.5 accent-accent cursor-pointer"
          />
          {keyOptions ? (
            <input
              list={`kv-options-${pair.id}`}
              value={pair.key}
              onChange={(e) => onChange(pair.id, 'key', e.target.value)}
              placeholder={keyPlaceholder}
              className={`text-xs bg-surface-2 border rounded px-2 py-1 focus:outline-none focus:border-accent ${pair.enabled ? 'border-border text-gray-200' : 'border-border/40 text-gray-500'}`}
            />
          ) : (
            <input
              value={pair.key}
              onChange={(e) => onChange(pair.id, 'key', e.target.value)}
              placeholder={keyPlaceholder}
              className={`text-xs bg-surface-2 border rounded px-2 py-1 focus:outline-none focus:border-accent ${pair.enabled ? 'border-border text-gray-200' : 'border-border/40 text-gray-500'}`}
            />
          )}
          {keyOptions && (
            <datalist id={`kv-options-${pair.id}`}>
              {keyOptions.map((o) => <option key={o} value={o} />)}
            </datalist>
          )}
          <input
            value={pair.value}
            onChange={(e) => onChange(pair.id, 'value', e.target.value)}
            placeholder={valuePlaceholder}
            className={`text-xs bg-surface-2 border rounded px-2 py-1 focus:outline-none focus:border-accent font-mono ${pair.enabled ? 'border-border text-gray-200' : 'border-border/40 text-gray-500'}`}
          />
          <button
            onClick={() => onRemove(pair.id)}
            className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-400 p-0.5 transition-opacity"
          >
            <Trash2 size={12} />
          </button>
        </div>
      ))}
      <button
        onClick={onAdd}
        className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-300 mt-1 px-1 transition-colors"
      >
        <Plus size={12} /> Add {keyPlaceholder}
      </button>
    </div>
  );
}

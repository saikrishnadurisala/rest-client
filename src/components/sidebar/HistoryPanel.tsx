import { Trash2, Clock } from 'lucide-react';
import { useHistoryStore } from '../../stores/historyStore';
import { useRequestStore } from '../../stores/requestStore';

const METHOD_COLORS: Record<string, string> = {
  GET: 'text-green-400', POST: 'text-yellow-400', PUT: 'text-blue-400',
  PATCH: 'text-purple-400', DELETE: 'text-red-400', HEAD: 'text-cyan-400',
  OPTIONS: 'text-pink-400', TRACE: 'text-gray-400',
};

function statusColor(status?: number): string {
  if (!status) return 'text-gray-500';
  if (status >= 200 && status < 300) return 'text-green-400';
  if (status >= 400) return 'text-red-400';
  return 'text-yellow-400';
}

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return new Date(ts).toLocaleDateString();
}

interface Props {
  onRequestSelect: () => void;
}

export function HistoryPanel({ onRequestSelect }: Props) {
  const { entries, removeEntry, clearHistory } = useHistoryStore();
  const loadRequest = useRequestStore((s) => s.loadRequest);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-2 py-1.5 border-b border-border flex-shrink-0">
        <span className="text-xs text-gray-500">{entries.length} requests</span>
        {entries.length > 0 && (
          <button onClick={clearHistory} className="text-xs text-gray-500 hover:text-red-400 flex items-center gap-1 transition-colors">
            <Trash2 size={11} /> Clear
          </button>
        )}
      </div>
      <div className="flex-1 overflow-y-auto">
        {entries.length === 0 && (
          <div className="flex flex-col items-center justify-center h-32 gap-2 text-gray-600">
            <Clock size={20} />
            <p className="text-xs">No request history</p>
          </div>
        )}
        {entries.map((entry) => (
          <div
            key={entry.id}
            className="flex items-center gap-1.5 px-2 py-1.5 hover:bg-surface-2 group cursor-pointer"
            onClick={() => { loadRequest(entry); onRequestSelect(); }}
          >
            <span className={`text-[10px] font-bold w-10 flex-shrink-0 ${METHOD_COLORS[entry.method] ?? 'text-gray-400'}`}>{entry.method}</span>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-300 truncate font-mono">{entry.url || '(no url)'}</p>
              <div className="flex items-center gap-2">
                <span className={`text-[10px] ${statusColor(entry.responseStatus)}`}>{entry.responseStatus ?? '—'}</span>
                {entry.responseTime != null && <span className="text-[10px] text-gray-600">{entry.responseTime}ms</span>}
                <span className="text-[10px] text-gray-600">{timeAgo(entry.timestamp)}</span>
              </div>
            </div>
            <button onClick={(e) => { e.stopPropagation(); removeEntry(entry.id); }} className="opacity-0 group-hover:opacity-100 p-0.5 text-gray-500 hover:text-red-400"><Trash2 size={11} /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

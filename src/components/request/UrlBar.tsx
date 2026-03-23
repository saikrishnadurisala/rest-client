import { Send, Loader2, Save } from 'lucide-react';
import { useState } from 'react';
import { useRequestStore } from '../../stores/requestStore';
import { useResponseStore } from '../../stores/responseStore';
import { useRequest } from '../../hooks/useRequest';
import type { HttpMethod } from '../../types';

const METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS', 'TRACE'];

const METHOD_COLORS: Record<HttpMethod, string> = {
  GET: 'text-green-400',
  POST: 'text-yellow-400',
  PUT: 'text-blue-400',
  PATCH: 'text-purple-400',
  DELETE: 'text-red-400',
  HEAD: 'text-cyan-400',
  OPTIONS: 'text-pink-400',
  TRACE: 'text-gray-400',
};

interface Props {
  onSave?: () => void;
}

export function UrlBar({ onSave }: Props) {
  const { method, url, setMethod, setUrl, syncUrlToParams } = useRequestStore();
  const loading = useResponseStore((s) => s.loading);
  const { sendRequest } = useRequest();

  const handleUrlChange = (value: string) => {
    setUrl(value);
    if (value.includes('?')) syncUrlToParams();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') sendRequest();
  };

  return (
    <div className="flex items-center gap-2 p-3 border-b border-border">
      {/* Method selector */}
      <select
        value={method}
        onChange={(e) => setMethod(e.target.value as HttpMethod)}
        className={`text-xs font-bold bg-surface-2 border border-border rounded px-2 py-1.5 focus:outline-none focus:border-accent cursor-pointer ${METHOD_COLORS[method]}`}
      >
        {METHODS.map((m) => (
          <option key={m} value={m} className={METHOD_COLORS[m]}>{m}</option>
        ))}
      </select>

      {/* URL input */}
      <input
        value={url}
        onChange={(e) => handleUrlChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="https://api.example.com/endpoint"
        className="flex-1 text-sm bg-surface-2 border border-border rounded px-3 py-1.5 focus:outline-none focus:border-accent font-mono placeholder-gray-600"
      />

      {/* Save button */}
      {onSave && (
        <button
          onClick={onSave}
          title="Save to collection"
          className="flex items-center gap-1.5 text-xs bg-surface-2 border border-border rounded px-2.5 py-1.5 hover:bg-surface-3 text-gray-400 hover:text-gray-200 transition-colors"
        >
          <Save size={13} />
        </button>
      )}

      {/* Send button */}
      <button
        onClick={sendRequest}
        disabled={loading || !url}
        className="flex items-center gap-1.5 text-xs font-semibold bg-accent hover:bg-orange-400 disabled:bg-surface-3 disabled:text-gray-500 text-white rounded px-3 py-1.5 transition-colors"
      >
        {loading ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
        {loading ? 'Sending...' : 'Send'}
      </button>
    </div>
  );
}

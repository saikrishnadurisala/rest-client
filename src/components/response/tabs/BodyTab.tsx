import { useState } from 'react';
import Editor from '@monaco-editor/react';
import { useResponseStore } from '../../../stores/responseStore';

type ViewMode = 'pretty' | 'raw';

function detectLanguage(body: string, headers: Record<string, string>): string {
  const ct = headers['content-type'] ?? headers['Content-Type'] ?? '';
  if (ct.includes('json') || (body.trimStart().startsWith('{') || body.trimStart().startsWith('['))) return 'json';
  if (ct.includes('xml') || body.trimStart().startsWith('<')) return 'xml';
  if (ct.includes('html')) return 'html';
  return 'plaintext';
}

function prettyPrint(body: string, language: string): string {
  if (language === 'json') {
    try { return JSON.stringify(JSON.parse(body), null, 2); } catch { return body; }
  }
  return body;
}

export function ResponseBodyTab() {
  const { body, headers, loading, error } = useResponseStore();
  const [mode, setViewMode] = useState<ViewMode>('pretty');

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex flex-col items-center gap-2">
          <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          <span className="text-xs text-gray-500">Sending request...</span>
        </div>
      </div>
    );
  }

  if (!body && !error) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-xs text-gray-600">Hit Send to get a response</p>
      </div>
    );
  }

  if (error && !body) {
    return (
      <div className="flex items-center justify-center h-full p-4">
        <div className="text-center">
          <p className="text-xs text-red-400 font-semibold mb-1">Request Failed</p>
          <p className="text-xs text-gray-500">{error}</p>
          <p className="text-xs text-gray-600 mt-2">This may be a CORS restriction. Try using a browser extension to allow cross-origin requests.</p>
        </div>
      </div>
    );
  }

  const language = detectLanguage(body, headers);
  const displayBody = mode === 'pretty' ? prettyPrint(body, language) : body;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-1 px-2 py-1 border-b border-border flex-shrink-0">
        {(['pretty', 'raw'] as ViewMode[]).map((m) => (
          <button
            key={m}
            onClick={() => setViewMode(m)}
            className={`text-xs px-2 py-0.5 rounded capitalize transition-colors ${mode === m ? 'bg-surface-3 text-white' : 'text-gray-500 hover:text-gray-300'}`}
          >
            {m}
          </button>
        ))}
        <span className="ml-2 text-xs text-gray-600 capitalize">{language}</span>
      </div>
      <div className="flex-1 min-h-0">
        <Editor
          height="100%"
          language={language}
          value={displayBody}
          theme="vs-dark"
          options={{
            readOnly: true,
            minimap: { enabled: false },
            fontSize: 12,
            lineNumbers: 'off',
            scrollBeyondLastLine: false,
            wordWrap: 'on',
            domReadOnly: true,
            contextmenu: false,
          }}
        />
      </div>
    </div>
  );
}

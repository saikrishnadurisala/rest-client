import { useState } from 'react';
import { X, Copy, Check } from 'lucide-react';
import { useRequestStore } from '../../stores/requestStore';
import { exportAsCurl, importFromCurl } from '../../utils/importExport';
import type { SavedRequest } from '../../types';

interface Props {
  mode: 'export-curl' | 'import-curl';
  onClose: () => void;
}

export function ImportExportModal({ mode, onClose }: Props) {
  const request = useRequestStore();
  const loadRequest = useRequestStore((s) => s.loadRequest);
  const [copied, setCopied] = useState(false);
  const [importText, setImportText] = useState('');
  const [error, setError] = useState('');

  const curlCommand = exportAsCurl(request as unknown as SavedRequest);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(curlCommand);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleImport = () => {
    try {
      const partial = importFromCurl(importText.trim());
      loadRequest({ ...request, ...partial });
      onClose();
    } catch {
      setError('Could not parse the cURL command. Make sure it starts with "curl".');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="bg-surface-1 border border-border rounded-lg w-[560px]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-sm font-semibold">{mode === 'export-curl' ? 'Export as cURL' : 'Import from cURL'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white"><X size={16} /></button>
        </div>
        <div className="p-4">
          {mode === 'export-curl' ? (
            <>
              <div className="relative">
                <pre className="text-xs font-mono bg-surface-2 border border-border rounded p-3 whitespace-pre-wrap break-all text-gray-300 max-h-48 overflow-y-auto">
                  {curlCommand}
                </pre>
                <button onClick={handleCopy} className="absolute top-2 right-2 p-1 text-gray-400 hover:text-white bg-surface-3 rounded">
                  {copied ? <Check size={13} className="text-green-400" /> : <Copy size={13} />}
                </button>
              </div>
            </>
          ) : (
            <>
              <textarea
                value={importText}
                onChange={(e) => { setImportText(e.target.value); setError(''); }}
                placeholder="Paste a cURL command here..."
                className="w-full h-36 text-xs font-mono bg-surface-2 border border-border rounded px-3 py-2 focus:outline-none focus:border-accent resize-none"
              />
              {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
              <div className="flex justify-end gap-2 mt-3">
                <button onClick={onClose} className="text-xs px-3 py-1.5 text-gray-400 hover:text-gray-200">Cancel</button>
                <button onClick={handleImport} className="text-xs px-3 py-1.5 bg-accent hover:bg-orange-400 text-white rounded font-semibold">Import</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

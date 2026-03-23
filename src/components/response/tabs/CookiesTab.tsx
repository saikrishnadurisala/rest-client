import { useResponseStore } from '../../../stores/responseStore';

export function CookiesTab() {
  const { headers } = useResponseStore();
  const setCookie = headers['set-cookie'] ?? headers['Set-Cookie'] ?? '';
  const cookies = setCookie ? setCookie.split(',').map((c) => c.trim()).filter(Boolean) : [];

  if (!cookies.length) {
    return <div className="flex items-center justify-center h-full"><p className="text-xs text-gray-600">No cookies in this response</p></div>;
  }

  return (
    <div className="overflow-y-auto p-2">
      {cookies.map((cookie, i) => (
        <div key={i} className="text-xs font-mono text-gray-300 border-b border-border/40 py-1.5 px-2 hover:bg-surface-2">
          {cookie}
        </div>
      ))}
    </div>
  );
}

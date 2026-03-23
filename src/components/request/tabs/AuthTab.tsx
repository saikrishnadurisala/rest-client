import { useRequestStore } from '../../../stores/requestStore';
import type { AuthType, ApiKeyLocation } from '../../../types';

const AUTH_TYPES: { value: AuthType; label: string }[] = [
  { value: 'none', label: 'No Auth' },
  { value: 'bearer', label: 'Bearer Token' },
  { value: 'basic', label: 'Basic Auth' },
  { value: 'api-key', label: 'API Key' },
];

export function AuthTab() {
  const { auth, setAuth, setAuthType } = useRequestStore();

  return (
    <div className="p-3 flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <label className="text-xs text-gray-400 w-20 flex-shrink-0">Auth Type</label>
        <select
          value={auth.type}
          onChange={(e) => setAuthType(e.target.value as AuthType)}
          className="text-xs bg-surface-2 border border-border rounded px-2 py-1.5 focus:outline-none focus:border-accent"
        >
          {AUTH_TYPES.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
      </div>

      {auth.type === 'bearer' && (
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-400 w-20 flex-shrink-0">Token</label>
          <input
            type="text"
            value={auth.bearer ?? ''}
            onChange={(e) => setAuth({ ...auth, bearer: e.target.value })}
            placeholder="Bearer token"
            className="flex-1 text-xs font-mono bg-surface-2 border border-border rounded px-2 py-1.5 focus:outline-none focus:border-accent"
          />
        </div>
      )}

      {auth.type === 'basic' && (
        <>
          <div className="flex items-center gap-2">
            <label className="text-xs text-gray-400 w-20 flex-shrink-0">Username</label>
            <input
              type="text"
              value={auth.username ?? ''}
              onChange={(e) => setAuth({ ...auth, username: e.target.value })}
              placeholder="Username"
              className="flex-1 text-xs bg-surface-2 border border-border rounded px-2 py-1.5 focus:outline-none focus:border-accent"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-gray-400 w-20 flex-shrink-0">Password</label>
            <input
              type="password"
              value={auth.password ?? ''}
              onChange={(e) => setAuth({ ...auth, password: e.target.value })}
              placeholder="Password"
              className="flex-1 text-xs bg-surface-2 border border-border rounded px-2 py-1.5 focus:outline-none focus:border-accent"
            />
          </div>
        </>
      )}

      {auth.type === 'api-key' && (
        <>
          <div className="flex items-center gap-2">
            <label className="text-xs text-gray-400 w-20 flex-shrink-0">Key Name</label>
            <input
              type="text"
              value={auth.apiKey?.key ?? ''}
              onChange={(e) => setAuth({ ...auth, apiKey: { ...(auth.apiKey ?? { value: '', in: 'header' }), key: e.target.value } })}
              placeholder="e.g. X-API-Key"
              className="flex-1 text-xs bg-surface-2 border border-border rounded px-2 py-1.5 focus:outline-none focus:border-accent"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-gray-400 w-20 flex-shrink-0">Key Value</label>
            <input
              type="text"
              value={auth.apiKey?.value ?? ''}
              onChange={(e) => setAuth({ ...auth, apiKey: { ...(auth.apiKey ?? { key: '', in: 'header' }), value: e.target.value } })}
              placeholder="API key value"
              className="flex-1 text-xs font-mono bg-surface-2 border border-border rounded px-2 py-1.5 focus:outline-none focus:border-accent"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-gray-400 w-20 flex-shrink-0">Add to</label>
            <select
              value={auth.apiKey?.in ?? 'header'}
              onChange={(e) => setAuth({ ...auth, apiKey: { ...(auth.apiKey ?? { key: '', value: '' }), in: e.target.value as ApiKeyLocation } })}
              className="text-xs bg-surface-2 border border-border rounded px-2 py-1.5 focus:outline-none focus:border-accent"
            >
              <option value="header">Header</option>
              <option value="query">Query Param</option>
            </select>
          </div>
        </>
      )}

      {auth.type === 'none' && (
        <p className="text-xs text-gray-500">This request does not use any authorization. Select an auth type above to configure credentials.</p>
      )}
    </div>
  );
}

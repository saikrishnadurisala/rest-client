import { useState } from 'react';
import { Globe, ChevronDown, Settings, Plus, Trash2, X } from 'lucide-react';
import { useEnvironmentStore } from '../../stores/environmentStore';
import { nanoid } from '../../utils/nanoid';

export function TopBar() {
  const { environments, activeEnvironmentId, setActiveEnvironment, createEnvironment, deleteEnvironment, renameEnvironment, setVariable, addVariable, removeVariable } = useEnvironmentStore();
  const [showEnvModal, setShowEnvModal] = useState(false);
  const [editingEnvId, setEditingEnvId] = useState<string | null>(null);

  const activeEnv = environments.find((e) => e.id === activeEnvironmentId);

  return (
    <>
      <header className="h-10 bg-surface-1 border-b border-border flex items-center px-4 gap-4 flex-shrink-0">
        <div className="flex items-center gap-2 text-accent font-semibold text-sm">
          <Globe size={16} />
          <span>REST Client</span>
        </div>
        <div className="flex-1" />
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowEnvModal(true)}
            className="flex items-center gap-1.5 text-xs bg-surface-2 border border-border rounded px-2.5 py-1 hover:bg-surface-3 transition-colors"
          >
            <span className="text-gray-400">Environment:</span>
            <span className="text-gray-200">{activeEnv?.name ?? 'No Environment'}</span>
            <ChevronDown size={12} className="text-gray-400" />
          </button>
        </div>
      </header>

      {showEnvModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center" onClick={() => setShowEnvModal(false)}>
          <div className="bg-surface-1 border border-border rounded-lg w-[700px] max-h-[80vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h2 className="text-sm font-semibold">Environments</h2>
              <button onClick={() => setShowEnvModal(false)} className="text-gray-400 hover:text-white"><X size={16} /></button>
            </div>
            <div className="flex flex-1 min-h-0">
              {/* Env list */}
              <div className="w-48 border-r border-border p-2 flex flex-col gap-1 overflow-y-auto">
                <button
                  onClick={() => { setActiveEnvironment(null); setEditingEnvId(null); }}
                  className={`text-left text-xs px-2 py-1.5 rounded hover:bg-surface-3 ${!activeEnvironmentId ? 'bg-surface-3 text-white' : 'text-gray-400'}`}
                >
                  No Environment
                </button>
                {environments.map((env) => (
                  <div key={env.id} className={`flex items-center gap-1 group rounded ${editingEnvId === env.id ? 'bg-surface-3' : ''}`}>
                    <button
                      onClick={() => { setActiveEnvironment(env.id); setEditingEnvId(env.id); }}
                      className={`flex-1 text-left text-xs px-2 py-1.5 rounded hover:bg-surface-3 ${activeEnvironmentId === env.id ? 'text-white' : 'text-gray-400'}`}
                    >
                      {env.name}
                    </button>
                    <button onClick={() => deleteEnvironment(env.id)} className="opacity-0 group-hover:opacity-100 p-0.5 text-gray-500 hover:text-red-400">
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => createEnvironment('New Environment')}
                  className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-300 px-2 py-1 mt-1"
                >
                  <Plus size={12} /> Add Environment
                </button>
              </div>
              {/* Env variables */}
              <div className="flex-1 p-3 overflow-y-auto">
                {editingEnvId ? (
                  <EnvEditor envId={editingEnvId} />
                ) : (
                  <p className="text-xs text-gray-500 mt-4 text-center">Select an environment to edit variables</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function EnvEditor({ envId }: { envId: string }) {
  const { environments, setVariable, addVariable, removeVariable, renameEnvironment } = useEnvironmentStore();
  const env = environments.find((e) => e.id === envId);
  if (!env) return null;

  return (
    <div className="flex flex-col gap-2">
      <input
        value={env.name}
        onChange={(e) => renameEnvironment(envId, e.target.value)}
        className="text-sm font-medium bg-surface-2 border border-border rounded px-2 py-1 w-full focus:outline-none focus:border-accent"
      />
      <div className="grid grid-cols-2 gap-1 text-xs text-gray-500 font-medium px-1">
        <span>Variable</span><span>Value</span>
      </div>
      {env.variables.map((v) => (
        <div key={v.id} className="flex gap-1 items-center group">
          <input
            value={v.key}
            onChange={(e) => setVariable(envId, v.id, 'key', e.target.value)}
            placeholder="Variable"
            className="flex-1 text-xs bg-surface-2 border border-border rounded px-2 py-1 focus:outline-none focus:border-accent"
          />
          <input
            value={v.value}
            onChange={(e) => setVariable(envId, v.id, 'value', e.target.value)}
            placeholder="Value"
            className="flex-1 text-xs bg-surface-2 border border-border rounded px-2 py-1 focus:outline-none focus:border-accent"
          />
          <button onClick={() => removeVariable(envId, v.id)} className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-400 p-0.5">
            <X size={12} />
          </button>
        </div>
      ))}
      <button onClick={() => addVariable(envId)} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-300 mt-1">
        <Plus size={12} /> Add Variable
      </button>
    </div>
  );
}

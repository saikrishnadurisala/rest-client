import { useState } from 'react';
import { ParamsTab } from './tabs/ParamsTab';
import { HeadersTab } from './tabs/HeadersTab';
import { AuthTab } from './tabs/AuthTab';
import { BodyTab } from './tabs/BodyTab';
import { PreRequestTab } from './tabs/PreRequestTab';
import { TestsTab } from './tabs/TestsTab';
import { useRequestStore } from '../../stores/requestStore';

type Tab = 'params' | 'headers' | 'auth' | 'body' | 'pre-request' | 'tests';

const TABS: { id: Tab; label: string }[] = [
  { id: 'params', label: 'Params' },
  { id: 'headers', label: 'Headers' },
  { id: 'auth', label: 'Auth' },
  { id: 'body', label: 'Body' },
  { id: 'pre-request', label: 'Pre-request' },
  { id: 'tests', label: 'Tests' },
];

export function RequestBuilder() {
  const [activeTab, setActiveTab] = useState<Tab>('params');
  const { params, headers, auth, body } = useRequestStore();

  const getBadge = (tab: Tab): number => {
    if (tab === 'params') return params.filter((p) => p.enabled && p.key).length;
    if (tab === 'headers') return headers.filter((h) => h.enabled && h.key).length;
    if (tab === 'auth') return auth.type !== 'none' ? 1 : 0;
    if (tab === 'body') return body.type !== 'none' ? 1 : 0;
    return 0;
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center border-b border-border flex-shrink-0">
        {TABS.map((tab) => {
          const badge = getBadge(tab.id);
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1 text-xs px-3 py-2 border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-accent text-white'
                  : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              {tab.label}
              {badge > 0 && (
                <span className="bg-accent/20 text-accent text-[10px] font-bold rounded-full px-1 min-w-[14px] text-center leading-4">
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto">
        {activeTab === 'params' && <ParamsTab />}
        {activeTab === 'headers' && <HeadersTab />}
        {activeTab === 'auth' && <AuthTab />}
        {activeTab === 'body' && <div className="h-full"><BodyTab /></div>}
        {activeTab === 'pre-request' && <div className="h-64"><PreRequestTab /></div>}
        {activeTab === 'tests' && <div className="h-64"><TestsTab /></div>}
      </div>
    </div>
  );
}

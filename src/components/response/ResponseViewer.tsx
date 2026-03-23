import { useState } from 'react';
import { ResponseStatus } from './ResponseStatus';
import { ResponseBodyTab } from './tabs/BodyTab';
import { ResponseHeadersTab } from './tabs/HeadersTab';
import { CookiesTab } from './tabs/CookiesTab';
import { ConsoleTab } from './tabs/ConsoleTab';
import { useResponseStore } from '../../stores/responseStore';

type Tab = 'body' | 'headers' | 'cookies' | 'console';

const TABS: { id: Tab; label: string }[] = [
  { id: 'body', label: 'Body' },
  { id: 'headers', label: 'Headers' },
  { id: 'cookies', label: 'Cookies' },
  { id: 'console', label: 'Console' },
];

export function ResponseViewer() {
  const [activeTab, setActiveTab] = useState<Tab>('body');
  const { testResults, consoleLogs } = useResponseStore();

  const getBadge = (tab: Tab) => {
    if (tab === 'console') return testResults.length + consoleLogs.length;
    return 0;
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-border flex-shrink-0">
        <div className="flex items-center gap-1">
          {TABS.map((tab) => {
            const badge = getBadge(tab.id);
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1 text-xs px-2.5 py-1.5 border-b-2 transition-colors ${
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
        <ResponseStatus />
      </div>
      <div className="flex-1 min-h-0">
        {activeTab === 'body' && <ResponseBodyTab />}
        {activeTab === 'headers' && <ResponseHeadersTab />}
        {activeTab === 'cookies' && <CookiesTab />}
        {activeTab === 'console' && <ConsoleTab />}
      </div>
    </div>
  );
}

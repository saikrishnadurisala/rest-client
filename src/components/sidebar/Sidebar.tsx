import { useState } from 'react';
import { Layers, Clock } from 'lucide-react';
import { CollectionsPanel } from './CollectionsPanel';
import { HistoryPanel } from './HistoryPanel';

type Tab = 'collections' | 'history';

interface Props {
  onRequestSelect: () => void;
}

export function Sidebar({ onRequestSelect }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('collections');

  return (
    <div className="flex flex-col h-full bg-surface-1 border-r border-border">
      <div className="flex border-b border-border flex-shrink-0">
        <button
          onClick={() => setActiveTab('collections')}
          className={`flex-1 flex items-center justify-center gap-1.5 text-xs py-2 transition-colors ${activeTab === 'collections' ? 'text-white border-b-2 border-accent' : 'text-gray-500 hover:text-gray-300'}`}
        >
          <Layers size={13} /> Collections
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`flex-1 flex items-center justify-center gap-1.5 text-xs py-2 transition-colors ${activeTab === 'history' ? 'text-white border-b-2 border-accent' : 'text-gray-500 hover:text-gray-300'}`}
        >
          <Clock size={13} /> History
        </button>
      </div>
      <div className="flex-1 min-h-0">
        {activeTab === 'collections' && <CollectionsPanel onRequestSelect={onRequestSelect} />}
        {activeTab === 'history' && <HistoryPanel onRequestSelect={onRequestSelect} />}
      </div>
    </div>
  );
}

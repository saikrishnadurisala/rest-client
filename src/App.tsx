import { useState } from 'react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { TopBar } from './components/layout/TopBar';
import { Sidebar } from './components/sidebar/Sidebar';
import { UrlBar } from './components/request/UrlBar';
import { RequestBuilder } from './components/request/RequestBuilder';
import { ResponseViewer } from './components/response/ResponseViewer';
import { SaveRequestModal } from './components/modals/SaveRequestModal';
import { ImportExportModal } from './components/modals/ImportExportModal';
import { Share2, Download } from 'lucide-react';

type Modal = 'save' | 'export-curl' | 'import-curl' | null;

export function App() {
  const [modal, setModal] = useState<Modal>(null);

  return (
    <div className="flex flex-col h-screen bg-surface-0 text-gray-100 overflow-hidden">
      <TopBar />

      <div className="flex-1 min-h-0">
        <PanelGroup direction="horizontal" className="h-full">
          {/* Sidebar */}
          <Panel defaultSize={18} minSize={12} maxSize={35}>
            <Sidebar onRequestSelect={() => {}} />
          </Panel>

          <PanelResizeHandle className="w-px bg-border hover:bg-accent/50 transition-colors cursor-col-resize" />

          {/* Main area */}
          <Panel defaultSize={82} minSize={50}>
            <PanelGroup direction="vertical" className="h-full">
              {/* Request panel */}
              <Panel defaultSize={50} minSize={20}>
                <div className="flex flex-col h-full bg-surface-0">
                  <div className="flex items-center border-b border-border">
                    <div className="flex-1">
                      <UrlBar onSave={() => setModal('save')} />
                    </div>
                    <div className="flex items-center gap-1 pr-3">
                      <button
                        onClick={() => setModal('import-curl')}
                        title="Import from cURL"
                        className="text-xs flex items-center gap-1 px-2 py-1 text-gray-500 hover:text-gray-300 transition-colors"
                      >
                        <Download size={12} /> cURL
                      </button>
                      <button
                        onClick={() => setModal('export-curl')}
                        title="Export as cURL"
                        className="text-xs flex items-center gap-1 px-2 py-1 text-gray-500 hover:text-gray-300 transition-colors"
                      >
                        <Share2 size={12} />
                      </button>
                    </div>
                  </div>
                  <div className="flex-1 min-h-0">
                    <RequestBuilder />
                  </div>
                </div>
              </Panel>

              <PanelResizeHandle className="h-px bg-border hover:bg-accent/50 transition-colors cursor-row-resize" />

              {/* Response panel */}
              <Panel defaultSize={50} minSize={20}>
                <div className="h-full bg-surface-0 border-t border-border">
                  <ResponseViewer />
                </div>
              </Panel>
            </PanelGroup>
          </Panel>
        </PanelGroup>
      </div>

      {modal === 'save' && <SaveRequestModal onClose={() => setModal(null)} />}
      {(modal === 'export-curl' || modal === 'import-curl') && (
        <ImportExportModal mode={modal} onClose={() => setModal(null)} />
      )}
    </div>
  );
}

import { useState } from 'react';
import { Plus, ChevronRight, ChevronDown, Folder, FolderOpen, FileText, Trash2, Edit2, FolderPlus, Upload, Download } from 'lucide-react';
import { useCollectionsStore } from '../../stores/collectionsStore';
import { useRequestStore } from '../../stores/requestStore';
import { isFolder } from '../../types';
import type { Collection, SavedRequest, Folder as FolderType } from '../../types';
import { exportPostmanCollection, importPostmanCollection } from '../../utils/importExport';

const METHOD_COLORS: Record<string, string> = {
  GET: 'text-green-400', POST: 'text-yellow-400', PUT: 'text-blue-400',
  PATCH: 'text-purple-400', DELETE: 'text-red-400', HEAD: 'text-cyan-400',
  OPTIONS: 'text-pink-400', TRACE: 'text-gray-400',
};

interface Props {
  onRequestSelect: () => void;
}

export function CollectionsPanel({ onRequestSelect }: Props) {
  const { collections, createCollection, deleteCollection, renameCollection, deleteRequest, createFolder, deleteFolder, toggleFolder, importCollection } = useCollectionsStore();
  const loadRequest = useRequestStore((s) => s.loadRequest);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [expandedCollections, setExpandedCollections] = useState<Set<string>>(new Set());

  const handleExport = (col: Collection) => {
    const json = exportPostmanCollection(col);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${col.name}.postman_collection.json`;
    a.click(); URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file'; input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const text = await file.text();
      try {
        const col = importPostmanCollection(text);
        importCollection(col);
      } catch {
        alert('Failed to import collection. Please check the file format.');
      }
    };
    input.click();
  };

  const toggleCollection = (id: string) => {
    setExpandedCollections((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const startRename = (id: string, currentName: string) => {
    setEditingId(id);
    setEditingName(currentName);
  };

  const commitRename = (id: string, type: 'collection') => {
    if (editingName.trim()) renameCollection(id, editingName.trim());
    setEditingId(null);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-1 px-2 py-1.5 border-b border-border flex-shrink-0">
        <button onClick={() => createCollection('New Collection')} title="New Collection" className="p-1 text-gray-400 hover:text-gray-200 transition-colors"><Plus size={14} /></button>
        <button onClick={handleImport} title="Import Collection" className="p-1 text-gray-400 hover:text-gray-200 transition-colors"><Upload size={14} /></button>
        <span className="flex-1" />
      </div>
      <div className="flex-1 overflow-y-auto">
        {collections.length === 0 && (
          <div className="flex flex-col items-center justify-center h-32 gap-2 text-gray-600">
            <Folder size={20} />
            <p className="text-xs">No collections yet</p>
            <button onClick={() => createCollection('My Collection')} className="text-xs text-accent hover:underline">Create one</button>
          </div>
        )}
        {collections.map((col) => {
          const expanded = expandedCollections.has(col.id);
          return (
            <div key={col.id}>
              {/* Collection header */}
              <div className="flex items-center gap-1 px-2 py-1 hover:bg-surface-2 group cursor-pointer" onClick={() => toggleCollection(col.id)}>
                {expanded ? <ChevronDown size={12} className="text-gray-500 flex-shrink-0" /> : <ChevronRight size={12} className="text-gray-500 flex-shrink-0" />}
                {expanded ? <FolderOpen size={13} className="text-yellow-500/80 flex-shrink-0" /> : <Folder size={13} className="text-yellow-500/80 flex-shrink-0" />}
                {editingId === col.id ? (
                  <input
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    onBlur={() => commitRename(col.id, 'collection')}
                    onKeyDown={(e) => { if (e.key === 'Enter') commitRename(col.id, 'collection'); if (e.key === 'Escape') setEditingId(null); }}
                    className="flex-1 text-xs bg-surface-3 border border-accent rounded px-1 focus:outline-none"
                    autoFocus
                    onClick={(e) => e.stopPropagation()}
                  />
                ) : (
                  <span className="flex-1 text-xs text-gray-200 truncate">{col.name}</span>
                )}
                <div className="opacity-0 group-hover:opacity-100 flex gap-0.5">
                  <button onClick={(e) => { e.stopPropagation(); createFolder(col.id, 'New Folder'); }} className="p-0.5 text-gray-500 hover:text-gray-200" title="Add folder"><FolderPlus size={12} /></button>
                  <button onClick={(e) => { e.stopPropagation(); startRename(col.id, col.name); }} className="p-0.5 text-gray-500 hover:text-gray-200" title="Rename"><Edit2 size={12} /></button>
                  <button onClick={(e) => { e.stopPropagation(); handleExport(col); }} className="p-0.5 text-gray-500 hover:text-gray-200" title="Export"><Download size={12} /></button>
                  <button onClick={(e) => { e.stopPropagation(); deleteCollection(col.id); }} className="p-0.5 text-gray-500 hover:text-red-400" title="Delete"><Trash2 size={12} /></button>
                </div>
              </div>
              {/* Collection items */}
              {expanded && col.items.map((item) => {
                if (isFolder(item)) {
                  return (
                    <FolderItem
                      key={item.id}
                      folder={item}
                      collectionId={col.id}
                      onRequestClick={(req) => { loadRequest(req); onRequestSelect(); }}
                      onDeleteFolder={() => deleteFolder(col.id, item.id)}
                      onDeleteRequest={(reqId) => deleteRequest(col.id, reqId, item.id)}
                      onToggle={() => toggleFolder(col.id, item.id)}
                    />
                  );
                }
                return (
                  <RequestItem
                    key={item.id}
                    request={item}
                    indent={2}
                    onClick={() => { loadRequest(item); onRequestSelect(); }}
                    onDelete={() => deleteRequest(col.id, item.id)}
                  />
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function FolderItem({ folder, collectionId, onRequestClick, onDeleteFolder, onDeleteRequest, onToggle }: {
  folder: FolderType; collectionId: string;
  onRequestClick: (req: SavedRequest) => void;
  onDeleteFolder: () => void;
  onDeleteRequest: (id: string) => void;
  onToggle: () => void;
}) {
  return (
    <div>
      <div className="flex items-center gap-1 pl-5 pr-2 py-1 hover:bg-surface-2 group cursor-pointer" onClick={onToggle}>
        {folder.expanded ? <ChevronDown size={11} className="text-gray-500 flex-shrink-0" /> : <ChevronRight size={11} className="text-gray-500 flex-shrink-0" />}
        {folder.expanded ? <FolderOpen size={12} className="text-gray-400 flex-shrink-0" /> : <Folder size={12} className="text-gray-400 flex-shrink-0" />}
        <span className="flex-1 text-xs text-gray-300 truncate">{folder.name}</span>
        <div className="opacity-0 group-hover:opacity-100 flex gap-0.5">
          <button onClick={(e) => { e.stopPropagation(); onDeleteFolder(); }} className="p-0.5 text-gray-500 hover:text-red-400"><Trash2 size={11} /></button>
        </div>
      </div>
      {folder.expanded && folder.items.map((req) => (
        <RequestItem key={req.id} request={req} indent={3} onClick={() => onRequestClick(req)} onDelete={() => onDeleteRequest(req.id)} />
      ))}
    </div>
  );
}

function RequestItem({ request, indent, onClick, onDelete }: { request: SavedRequest; indent: number; onClick: () => void; onDelete: () => void }) {
  return (
    <div
      className="flex items-center gap-1.5 py-1 pr-2 hover:bg-surface-2 group cursor-pointer"
      style={{ paddingLeft: `${indent * 0.75}rem` }}
      onClick={onClick}
    >
      <FileText size={11} className="text-gray-500 flex-shrink-0" />
      <span className={`text-[10px] font-bold w-10 flex-shrink-0 ${METHOD_COLORS[request.method] ?? 'text-gray-400'}`}>{request.method}</span>
      <span className="flex-1 text-xs text-gray-300 truncate">{request.name}</span>
      <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="opacity-0 group-hover:opacity-100 p-0.5 text-gray-500 hover:text-red-400"><Trash2 size={11} /></button>
    </div>
  );
}

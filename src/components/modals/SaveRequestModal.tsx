import { useState } from 'react';
import { X, Plus } from 'lucide-react';
import { useCollectionsStore } from '../../stores/collectionsStore';
import { useRequestStore } from '../../stores/requestStore';
import { isFolder } from '../../types';

interface Props {
  onClose: () => void;
}

export function SaveRequestModal({ onClose }: Props) {
  const { collections, createCollection, saveRequest } = useCollectionsStore();
  const request = useRequestStore();
  const [name, setName] = useState(request.name || 'Untitled Request');
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>(collections[0]?.id ?? '');
  const [selectedFolderId, setSelectedFolderId] = useState<string>('');
  const [newCollectionName, setNewCollectionName] = useState('');
  const [creatingNew, setCreatingNew] = useState(collections.length === 0);

  const selectedCollection = collections.find((c) => c.id === selectedCollectionId);
  const folders = selectedCollection?.items.filter(isFolder) ?? [];

  const handleSave = () => {
    let colId = selectedCollectionId;
    if (creatingNew) {
      if (!newCollectionName.trim()) return;
      const col = createCollection(newCollectionName.trim());
      colId = col.id;
    }
    if (!colId) return;
    saveRequest({ ...request, name: name.trim() || 'Untitled Request' }, colId, selectedFolderId || undefined);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="bg-surface-1 border border-border rounded-lg w-96" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-sm font-semibold">Save Request</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white"><X size={16} /></button>
        </div>
        <div className="p-4 flex flex-col gap-3">
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Request Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full text-sm bg-surface-2 border border-border rounded px-3 py-1.5 focus:outline-none focus:border-accent"
              autoFocus
            />
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Collection</label>
            {creatingNew ? (
              <div className="flex gap-2">
                <input
                  value={newCollectionName}
                  onChange={(e) => setNewCollectionName(e.target.value)}
                  placeholder="Collection name"
                  className="flex-1 text-sm bg-surface-2 border border-border rounded px-3 py-1.5 focus:outline-none focus:border-accent"
                />
                {collections.length > 0 && (
                  <button onClick={() => setCreatingNew(false)} className="text-xs text-gray-400 hover:text-gray-200">Existing</button>
                )}
              </div>
            ) : (
              <div className="flex gap-2">
                <select
                  value={selectedCollectionId}
                  onChange={(e) => { setSelectedCollectionId(e.target.value); setSelectedFolderId(''); }}
                  className="flex-1 text-sm bg-surface-2 border border-border rounded px-2 py-1.5 focus:outline-none focus:border-accent"
                >
                  {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <button onClick={() => setCreatingNew(true)} className="p-1.5 text-gray-400 hover:text-gray-200 border border-border rounded" title="New collection">
                  <Plus size={14} />
                </button>
              </div>
            )}
          </div>
          {!creatingNew && folders.length > 0 && (
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Folder (optional)</label>
              <select
                value={selectedFolderId}
                onChange={(e) => setSelectedFolderId(e.target.value)}
                className="w-full text-sm bg-surface-2 border border-border rounded px-2 py-1.5 focus:outline-none focus:border-accent"
              >
                <option value="">— No folder —</option>
                {folders.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </div>
          )}
        </div>
        <div className="flex justify-end gap-2 p-4 border-t border-border">
          <button onClick={onClose} className="text-xs px-3 py-1.5 text-gray-400 hover:text-gray-200 transition-colors">Cancel</button>
          <button onClick={handleSave} className="text-xs px-3 py-1.5 bg-accent hover:bg-orange-400 text-white rounded transition-colors font-semibold">Save</button>
        </div>
      </div>
    </div>
  );
}

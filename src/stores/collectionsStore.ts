import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { nanoid } from '../utils/nanoid';
import type { Collection, SavedRequest, Folder, RequestState } from '../types';
import { isFolder } from '../types';

interface CollectionsStore {
  collections: Collection[];
  createCollection: (name: string) => Collection;
  deleteCollection: (id: string) => void;
  renameCollection: (id: string, name: string) => void;
  saveRequest: (req: RequestState, collectionId: string, folderId?: string) => SavedRequest;
  updateRequest: (collectionId: string, reqId: string, req: Partial<RequestState>) => void;
  deleteRequest: (collectionId: string, reqId: string, folderId?: string) => void;
  createFolder: (collectionId: string, name: string) => void;
  deleteFolder: (collectionId: string, folderId: string) => void;
  renameFolder: (collectionId: string, folderId: string, name: string) => void;
  toggleFolder: (collectionId: string, folderId: string) => void;
  importCollection: (collection: Collection) => void;
}

export const useCollectionsStore = create<CollectionsStore>()(
  persist(
    immer((set) => ({
      collections: [],

      createCollection: (name) => {
        const col: Collection = { id: nanoid(), name, items: [] };
        set((s) => { s.collections.push(col); });
        return col;
      },

      deleteCollection: (id) => set((s) => {
        s.collections = s.collections.filter((c) => c.id !== id);
      }),

      renameCollection: (id, name) => set((s) => {
        const col = s.collections.find((c) => c.id === id);
        if (col) col.name = name;
      }),

      saveRequest: (req, collectionId, folderId) => {
        const saved: SavedRequest = { ...req, id: nanoid(), createdAt: Date.now() };
        set((s) => {
          const col = s.collections.find((c) => c.id === collectionId);
          if (!col) return;
          if (folderId) {
            const folder = col.items.find((i) => isFolder(i) && i.id === folderId) as Folder | undefined;
            if (folder) folder.items.push(saved);
          } else {
            col.items.push(saved);
          }
        });
        return saved;
      },

      updateRequest: (collectionId, reqId, req) => set((s) => {
        const col = s.collections.find((c) => c.id === collectionId);
        if (!col) return;
        for (const item of col.items) {
          if (!isFolder(item) && item.id === reqId) {
            Object.assign(item, req);
            return;
          }
          if (isFolder(item)) {
            const r = item.items.find((r) => r.id === reqId);
            if (r) { Object.assign(r, req); return; }
          }
        }
      }),

      deleteRequest: (collectionId, reqId, folderId) => set((s) => {
        const col = s.collections.find((c) => c.id === collectionId);
        if (!col) return;
        if (folderId) {
          const folder = col.items.find((i) => isFolder(i) && i.id === folderId) as Folder | undefined;
          if (folder) folder.items = folder.items.filter((r) => r.id !== reqId);
        } else {
          col.items = col.items.filter((i) => isFolder(i) || i.id !== reqId);
        }
      }),

      createFolder: (collectionId, name) => set((s) => {
        const col = s.collections.find((c) => c.id === collectionId);
        if (col) col.items.push({ id: nanoid(), name, items: [], expanded: true });
      }),

      deleteFolder: (collectionId, folderId) => set((s) => {
        const col = s.collections.find((c) => c.id === collectionId);
        if (col) col.items = col.items.filter((i) => !(isFolder(i) && i.id === folderId));
      }),

      renameFolder: (collectionId, folderId, name) => set((s) => {
        const col = s.collections.find((c) => c.id === collectionId);
        const folder = col?.items.find((i) => isFolder(i) && i.id === folderId) as Folder | undefined;
        if (folder) folder.name = name;
      }),

      toggleFolder: (collectionId, folderId) => set((s) => {
        const col = s.collections.find((c) => c.id === collectionId);
        const folder = col?.items.find((i) => isFolder(i) && i.id === folderId) as Folder | undefined;
        if (folder) folder.expanded = !folder.expanded;
      }),

      importCollection: (collection) => set((s) => {
        s.collections.push(collection);
      }),
    })),
    { name: 'rest-client:collections' }
  )
);

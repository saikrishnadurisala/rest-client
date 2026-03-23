import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { nanoid } from '../utils/nanoid';
import type { Environment, KeyValuePair } from '../types';

interface EnvironmentStore {
  environments: Environment[];
  activeEnvironmentId: string | null;
  globalVariables: KeyValuePair[];
  createEnvironment: (name: string) => void;
  deleteEnvironment: (id: string) => void;
  renameEnvironment: (id: string, name: string) => void;
  setActiveEnvironment: (id: string | null) => void;
  setVariable: (envId: string, id: string, field: keyof Omit<KeyValuePair, 'id'>, value: string | boolean) => void;
  addVariable: (envId: string) => void;
  removeVariable: (envId: string, varId: string) => void;
  setGlobalVariable: (id: string, field: keyof Omit<KeyValuePair, 'id'>, value: string | boolean) => void;
  addGlobalVariable: () => void;
  removeGlobalVariable: (id: string) => void;
  getActiveVariables: () => Record<string, string>;
}

export const useEnvironmentStore = create<EnvironmentStore>()(
  persist(
    immer((set, get) => ({
      environments: [],
      activeEnvironmentId: null,
      globalVariables: [],

      createEnvironment: (name) => set((s) => {
        s.environments.push({ id: nanoid(), name, variables: [{ id: nanoid(), key: '', value: '', enabled: true }] });
      }),

      deleteEnvironment: (id) => set((s) => {
        s.environments = s.environments.filter((e) => e.id !== id);
        if (s.activeEnvironmentId === id) s.activeEnvironmentId = null;
      }),

      renameEnvironment: (id, name) => set((s) => {
        const env = s.environments.find((e) => e.id === id);
        if (env) env.name = name;
      }),

      setActiveEnvironment: (id) => set((s) => { s.activeEnvironmentId = id; }),

      setVariable: (envId, id, field, value) => set((s) => {
        const env = s.environments.find((e) => e.id === envId);
        const v = env?.variables.find((v) => v.id === id);
        if (v) (v as Record<string, unknown>)[field] = value;
      }),

      addVariable: (envId) => set((s) => {
        const env = s.environments.find((e) => e.id === envId);
        if (env) env.variables.push({ id: nanoid(), key: '', value: '', enabled: true });
      }),

      removeVariable: (envId, varId) => set((s) => {
        const env = s.environments.find((e) => e.id === envId);
        if (env) env.variables = env.variables.filter((v) => v.id !== varId);
      }),

      setGlobalVariable: (id, field, value) => set((s) => {
        const v = s.globalVariables.find((v) => v.id === id);
        if (v) (v as Record<string, unknown>)[field] = value;
      }),

      addGlobalVariable: () => set((s) => {
        s.globalVariables.push({ id: nanoid(), key: '', value: '', enabled: true });
      }),

      removeGlobalVariable: (id) => set((s) => {
        s.globalVariables = s.globalVariables.filter((v) => v.id !== id);
      }),

      getActiveVariables: () => {
        const { environments, activeEnvironmentId, globalVariables } = get();
        const result: Record<string, string> = {};
        // Global vars first (lowest priority)
        for (const v of globalVariables) {
          if (v.enabled && v.key) result[v.key] = v.value;
        }
        // Active env vars (higher priority)
        if (activeEnvironmentId) {
          const env = environments.find((e) => e.id === activeEnvironmentId);
          for (const v of env?.variables ?? []) {
            if (v.enabled && v.key) result[v.key] = v.value;
          }
        }
        return result;
      },
    })),
    { name: 'rest-client:environments' }
  )
);

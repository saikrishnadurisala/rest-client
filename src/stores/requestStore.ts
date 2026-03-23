import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { nanoid } from '../utils/nanoid';
import type { RequestState, HttpMethod, KeyValuePair, AuthConfig, BodyConfig, BodyType, AuthType } from '../types';

const defaultRequest = (): RequestState => ({
  method: 'GET',
  url: '',
  params: [{ id: nanoid(), key: '', value: '', enabled: true }],
  headers: [{ id: nanoid(), key: '', value: '', enabled: true }],
  auth: { type: 'none' },
  body: {
    type: 'none',
    content: '',
    formData: [{ id: nanoid(), key: '', value: '', enabled: true }],
    urlencoded: [{ id: nanoid(), key: '', value: '', enabled: true }],
  },
  preRequestScript: '',
  testScript: '',
  name: 'Untitled Request',
});

interface RequestStore extends RequestState {
  setMethod: (method: HttpMethod) => void;
  setUrl: (url: string) => void;
  setName: (name: string) => void;
  setParam: (id: string, field: keyof Omit<KeyValuePair, 'id'>, value: string | boolean) => void;
  addParam: () => void;
  removeParam: (id: string) => void;
  setHeader: (id: string, field: keyof Omit<KeyValuePair, 'id'>, value: string | boolean) => void;
  addHeader: () => void;
  removeHeader: (id: string) => void;
  setAuth: (auth: AuthConfig) => void;
  setBody: (body: Partial<BodyConfig>) => void;
  setBodyType: (type: BodyType) => void;
  setAuthType: (type: AuthType) => void;
  setFormDataItem: (id: string, field: keyof Omit<KeyValuePair, 'id'>, value: string | boolean) => void;
  addFormDataItem: () => void;
  removeFormDataItem: (id: string) => void;
  setUrlencodedItem: (id: string, field: keyof Omit<KeyValuePair, 'id'>, value: string | boolean) => void;
  addUrlencodedItem: () => void;
  removeUrlencodedItem: (id: string) => void;
  setPreRequestScript: (script: string) => void;
  setTestScript: (script: string) => void;
  loadRequest: (req: RequestState) => void;
  syncParamsToUrl: () => void;
  syncUrlToParams: () => void;
}

export const useRequestStore = create<RequestStore>()(
  immer((set, get) => ({
    ...defaultRequest(),

    setMethod: (method) => set((s) => { s.method = method; }),
    setUrl: (url) => set((s) => { s.url = url; }),
    setName: (name) => set((s) => { s.name = name; }),

    setParam: (id, field, value) => set((s) => {
      const p = s.params.find((x) => x.id === id);
      if (p) (p as Record<string, unknown>)[field] = value;
    }),
    addParam: () => set((s) => {
      s.params.push({ id: nanoid(), key: '', value: '', enabled: true });
    }),
    removeParam: (id) => set((s) => {
      s.params = s.params.filter((x) => x.id !== id);
    }),

    setHeader: (id, field, value) => set((s) => {
      const h = s.headers.find((x) => x.id === id);
      if (h) (h as Record<string, unknown>)[field] = value;
    }),
    addHeader: () => set((s) => {
      s.headers.push({ id: nanoid(), key: '', value: '', enabled: true });
    }),
    removeHeader: (id) => set((s) => {
      s.headers = s.headers.filter((x) => x.id !== id);
    }),

    setAuth: (auth) => set((s) => { s.auth = auth; }),
    setAuthType: (type) => set((s) => { s.auth.type = type; }),

    setBody: (body) => set((s) => { Object.assign(s.body, body); }),
    setBodyType: (type) => set((s) => { s.body.type = type; }),

    setFormDataItem: (id, field, value) => set((s) => {
      const item = s.body.formData.find((x) => x.id === id);
      if (item) (item as Record<string, unknown>)[field] = value;
    }),
    addFormDataItem: () => set((s) => {
      s.body.formData.push({ id: nanoid(), key: '', value: '', enabled: true });
    }),
    removeFormDataItem: (id) => set((s) => {
      s.body.formData = s.body.formData.filter((x) => x.id !== id);
    }),

    setUrlencodedItem: (id, field, value) => set((s) => {
      const item = s.body.urlencoded.find((x) => x.id === id);
      if (item) (item as Record<string, unknown>)[field] = value;
    }),
    addUrlencodedItem: () => set((s) => {
      s.body.urlencoded.push({ id: nanoid(), key: '', value: '', enabled: true });
    }),
    removeUrlencodedItem: (id) => set((s) => {
      s.body.urlencoded = s.body.urlencoded.filter((x) => x.id !== id);
    }),

    setPreRequestScript: (script) => set((s) => { s.preRequestScript = script; }),
    setTestScript: (script) => set((s) => { s.testScript = script; }),

    loadRequest: (req) => set((s) => {
      Object.assign(s, req);
    }),

    syncParamsToUrl: () => {
      const { url, params } = get();
      try {
        const base = url.split('?')[0];
        const enabled = params.filter((p) => p.enabled && p.key);
        if (!enabled.length) {
          set((s) => { s.url = base; });
          return;
        }
        const qs = enabled.map((p) => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`).join('&');
        set((s) => { s.url = `${base}?${qs}`; });
      } catch {
        // ignore
      }
    },

    syncUrlToParams: () => {
      const { url } = get();
      try {
        const qIndex = url.indexOf('?');
        if (qIndex === -1) return;
        const qs = url.slice(qIndex + 1);
        const newParams: KeyValuePair[] = qs.split('&').map((pair) => {
          const [k, ...v] = pair.split('=');
          return { id: nanoid(), key: decodeURIComponent(k || ''), value: decodeURIComponent(v.join('=') || ''), enabled: true };
        });
        set((s) => {
          s.params = [...newParams, { id: nanoid(), key: '', value: '', enabled: true }];
        });
      } catch {
        // ignore
      }
    },
  }))
);

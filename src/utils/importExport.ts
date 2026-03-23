import type { Collection, SavedRequest, Folder, KeyValuePair } from '../types';
import { nanoid } from './nanoid';
import { isFolder } from '../types';

// ---- Postman Collection v2.1 types (minimal) ----
interface PostmanCollection {
  info: { name: string; schema: string };
  item: PostmanItem[];
}

interface PostmanItem {
  id?: string;
  name: string;
  item?: PostmanItem[];
  request?: PostmanRequest;
}

interface PostmanRequest {
  method: string;
  header: { key: string; value: string; disabled?: boolean }[];
  url: { raw: string; query?: { key: string; value: string; disabled?: boolean }[] };
  body?: {
    mode: string;
    raw?: string;
    urlencoded?: { key: string; value: string; disabled?: boolean }[];
    formdata?: { key: string; value: string; disabled?: boolean }[];
  };
  auth?: {
    type: string;
    bearer?: { key: string; value: string }[];
    basic?: { key: string; value: string }[];
    apikey?: { key: string; value: string }[];
  };
}

export function exportPostmanCollection(collection: Collection): string {
  const postman: PostmanCollection = {
    info: { name: collection.name, schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json' },
    item: collection.items.map(itemToPostman),
  };
  return JSON.stringify(postman, null, 2);
}

function itemToPostman(item: SavedRequest | Folder): PostmanItem {
  if (isFolder(item)) {
    return { id: item.id, name: item.name, item: item.items.map(itemToPostman) };
  }
  const req = item;
  const postmanItem: PostmanItem = {
    id: req.id,
    name: req.name,
    request: {
      method: req.method,
      header: req.headers
        .filter((h) => h.key)
        .map((h) => ({ key: h.key, value: h.value, disabled: !h.enabled })),
      url: {
        raw: req.url,
        query: req.params
          .filter((p) => p.key)
          .map((p) => ({ key: p.key, value: p.value, disabled: !p.enabled })),
      },
      body: buildPostmanBody(req),
      auth: buildPostmanAuth(req),
    },
  };
  return postmanItem;
}

function buildPostmanBody(req: SavedRequest): PostmanRequest['body'] | undefined {
  if (req.body.type === 'none') return undefined;
  if (req.body.type === 'json') return { mode: 'raw', raw: req.body.content };
  if (req.body.type === 'raw') return { mode: 'raw', raw: req.body.content };
  if (req.body.type === 'urlencoded') {
    return { mode: 'urlencoded', urlencoded: req.body.urlencoded.filter((i) => i.key).map((i) => ({ key: i.key, value: i.value, disabled: !i.enabled })) };
  }
  if (req.body.type === 'form-data') {
    return { mode: 'formdata', formdata: req.body.formData.filter((i) => i.key).map((i) => ({ key: i.key, value: i.value, disabled: !i.enabled })) };
  }
  return undefined;
}

function buildPostmanAuth(req: SavedRequest): PostmanRequest['auth'] | undefined {
  if (req.auth.type === 'none') return undefined;
  if (req.auth.type === 'bearer') {
    return { type: 'bearer', bearer: [{ key: 'token', value: req.auth.bearer ?? '' }] };
  }
  if (req.auth.type === 'basic') {
    return { type: 'basic', basic: [{ key: 'username', value: req.auth.username ?? '' }, { key: 'password', value: req.auth.password ?? '' }] };
  }
  if (req.auth.type === 'api-key' && req.auth.apiKey) {
    return { type: 'apikey', apikey: [{ key: 'key', value: req.auth.apiKey.key }, { key: 'value', value: req.auth.apiKey.value }, { key: 'in', value: req.auth.apiKey.in }] };
  }
  return undefined;
}

export function importPostmanCollection(json: string): Collection {
  const data: PostmanCollection = JSON.parse(json);
  return {
    id: nanoid(),
    name: data.info?.name ?? 'Imported Collection',
    items: (data.item ?? []).map(postmanItemToLocal),
  };
}

function postmanItemToLocal(item: PostmanItem): SavedRequest | Folder {
  if (item.item) {
    return {
      id: item.id ?? nanoid(),
      name: item.name,
      items: item.item.map(postmanItemToLocal).filter((i) => !isFolder(i)) as SavedRequest[],
      expanded: false,
    };
  }
  const req = item.request;
  if (!req) {
    return { id: item.id ?? nanoid(), name: item.name, items: [], expanded: false };
  }

  const kvPair = (k: string, v: string, enabled = true): KeyValuePair => ({ id: nanoid(), key: k, value: v, enabled });

  return {
    id: item.id ?? nanoid(),
    name: item.name,
    method: (req.method as SavedRequest['method']) ?? 'GET',
    url: req.url?.raw ?? '',
    params: (req.url?.query ?? []).map((q) => kvPair(q.key, q.value, !q.disabled)),
    headers: (req.header ?? []).map((h) => kvPair(h.key, h.value, !h.disabled)),
    auth: parsePostmanAuth(req.auth),
    body: parsePostmanBody(req.body),
    preRequestScript: '',
    testScript: '',
    createdAt: Date.now(),
  };
}

function parsePostmanAuth(auth?: PostmanRequest['auth']): SavedRequest['auth'] {
  if (!auth) return { type: 'none' };
  if (auth.type === 'bearer') {
    const token = auth.bearer?.find((b) => b.key === 'token')?.value ?? '';
    return { type: 'bearer', bearer: token };
  }
  if (auth.type === 'basic') {
    const username = auth.basic?.find((b) => b.key === 'username')?.value ?? '';
    const password = auth.basic?.find((b) => b.key === 'password')?.value ?? '';
    return { type: 'basic', username, password };
  }
  return { type: 'none' };
}

function parsePostmanBody(body?: PostmanRequest['body']): SavedRequest['body'] {
  const empty = { type: 'none' as const, content: '', formData: [], urlencoded: [] };
  if (!body) return empty;
  if (body.mode === 'raw') return { ...empty, type: 'json', content: body.raw ?? '' };
  if (body.mode === 'urlencoded') {
    return { ...empty, type: 'urlencoded', urlencoded: (body.urlencoded ?? []).map((i) => ({ id: nanoid(), key: i.key, value: i.value, enabled: !i.disabled })) };
  }
  if (body.mode === 'formdata') {
    return { ...empty, type: 'form-data', formData: (body.formdata ?? []).map((i) => ({ id: nanoid(), key: i.key, value: i.value, enabled: !i.disabled })) };
  }
  return empty;
}

// ---- cURL export ----
export function exportAsCurl(req: SavedRequest | { method: string; url: string; headers: KeyValuePair[]; body: { type: string; content: string }; auth: { type: string; bearer?: string; username?: string; password?: string } }): string {
  const parts: string[] = [`curl -X ${req.method}`];
  parts.push(`  '${req.url}'`);

  for (const h of req.headers as KeyValuePair[]) {
    if (h.enabled && h.key) parts.push(`  -H '${h.key}: ${h.value}'`);
  }

  if (req.auth.type === 'bearer' && req.auth.bearer) {
    parts.push(`  -H 'Authorization: Bearer ${req.auth.bearer}'`);
  } else if (req.auth.type === 'basic' && req.auth.username) {
    parts.push(`  -u '${req.auth.username}:${req.auth.password ?? ''}'`);
  }

  if ('body' in req && req.body.type !== 'none' && req.body.content) {
    parts.push(`  -d '${req.body.content.replace(/'/g, "\\'")}'`);
  }

  return parts.join(' \\\n');
}

// ---- cURL import (basic) ----
export function importFromCurl(curl: string): Partial<SavedRequest> {
  const method = (curl.match(/-X\s+(\w+)/)?.[1] ?? 'GET').toUpperCase();
  const url = curl.match(/curl[^']*'([^']+)'/)?.[1] ?? curl.match(/curl\s+(\S+)/)?.[1] ?? '';
  const headers: KeyValuePair[] = [];
  const headerMatches = curl.matchAll(/-H\s+'([^:]+):\s*([^']+)'/g);
  for (const m of headerMatches) {
    headers.push({ id: nanoid(), key: m[1].trim(), value: m[2].trim(), enabled: true });
  }
  const bodyMatch = curl.match(/-d\s+'([^']+)'/);
  const body = bodyMatch ? bodyMatch[1] : '';

  return {
    method: method as SavedRequest['method'],
    url,
    headers,
    body: { type: body ? 'json' : 'none', content: body, formData: [], urlencoded: [] },
    params: [],
    auth: { type: 'none' },
  };
}

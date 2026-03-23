export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS' | 'TRACE';
export type BodyType = 'none' | 'json' | 'form-data' | 'urlencoded' | 'raw' | 'binary';
export type AuthType = 'none' | 'bearer' | 'basic' | 'api-key';
export type ApiKeyLocation = 'header' | 'query';

export interface KeyValuePair {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
}

export interface AuthConfig {
  type: AuthType;
  bearer?: string;
  username?: string;
  password?: string;
  apiKey?: {
    key: string;
    value: string;
    in: ApiKeyLocation;
  };
}

export interface BodyConfig {
  type: BodyType;
  content: string;
  formData: KeyValuePair[];
  urlencoded: KeyValuePair[];
}

export interface RequestState {
  method: HttpMethod;
  url: string;
  params: KeyValuePair[];
  headers: KeyValuePair[];
  auth: AuthConfig;
  body: BodyConfig;
  preRequestScript: string;
  testScript: string;
  name: string;
}

export interface TestResult {
  name: string;
  passed: boolean;
  error?: string;
}

export interface ResponseState {
  status: number;
  statusText: string;
  time: number;
  size: number;
  headers: Record<string, string>;
  body: string;
  consoleLogs: string[];
  testResults: TestResult[];
  loading: boolean;
  error?: string;
}

export interface SavedRequest extends RequestState {
  id: string;
  createdAt: number;
}

export interface Folder {
  id: string;
  name: string;
  items: SavedRequest[];
  expanded?: boolean;
}

export interface Collection {
  id: string;
  name: string;
  items: (SavedRequest | Folder)[];
}

export function isFolder(item: SavedRequest | Folder): item is Folder {
  return 'items' in item && !('method' in item);
}

export interface Environment {
  id: string;
  name: string;
  variables: KeyValuePair[];
}

export interface HistoryEntry extends RequestState {
  id: string;
  timestamp: number;
  responseStatus?: number;
  responseTime?: number;
}

export interface AppSettings {
  theme: 'dark' | 'light';
  fontSize: number;
}

import { useRequestStore } from '../../../stores/requestStore';
import { KeyValueEditor } from '../KeyValueEditor';

const COMMON_HEADERS = [
  'Accept', 'Accept-Encoding', 'Accept-Language', 'Authorization',
  'Cache-Control', 'Content-Type', 'Content-Length', 'Cookie',
  'Host', 'If-Modified-Since', 'If-None-Match', 'Origin',
  'Referer', 'User-Agent', 'X-API-Key', 'X-Auth-Token',
  'X-Forwarded-For', 'X-Request-ID',
];

export function HeadersTab() {
  const { headers, setHeader, addHeader, removeHeader } = useRequestStore();

  return (
    <KeyValueEditor
      pairs={headers}
      onChange={setHeader}
      onAdd={addHeader}
      onRemove={removeHeader}
      keyPlaceholder="Header"
      valuePlaceholder="Value"
      keyOptions={COMMON_HEADERS}
    />
  );
}

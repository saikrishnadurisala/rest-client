import { useResponseStore } from '../../stores/responseStore';

function statusColor(status: number): string {
  if (status >= 200 && status < 300) return 'bg-green-500/20 text-green-400 border-green-500/30';
  if (status >= 300 && status < 400) return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
  if (status >= 400 && status < 500) return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
  if (status >= 500) return 'bg-red-500/20 text-red-400 border-red-500/30';
  return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function formatTime(ms: number): string {
  if (ms < 1000) return `${ms} ms`;
  return `${(ms / 1000).toFixed(2)} s`;
}

export function ResponseStatus() {
  const { status, statusText, time, size } = useResponseStore();

  if (!status) return null;

  return (
    <div className="flex items-center gap-3">
      <span className={`text-xs font-bold px-2 py-0.5 rounded border ${statusColor(status)}`}>
        {status} {statusText}
      </span>
      <span className="text-xs text-gray-400">
        <span className="text-gray-500">Time: </span>
        <span className="text-gray-300">{formatTime(time)}</span>
      </span>
      <span className="text-xs text-gray-400">
        <span className="text-gray-500">Size: </span>
        <span className="text-gray-300">{formatBytes(size)}</span>
      </span>
    </div>
  );
}

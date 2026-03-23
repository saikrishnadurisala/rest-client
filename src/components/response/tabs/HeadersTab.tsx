import { useResponseStore } from '../../../stores/responseStore';

export function ResponseHeadersTab() {
  const { headers } = useResponseStore();
  const entries = Object.entries(headers);

  if (!entries.length) {
    return <div className="flex items-center justify-center h-full"><p className="text-xs text-gray-600">No response headers yet</p></div>;
  }

  return (
    <div className="overflow-y-auto p-2">
      <table className="w-full text-xs">
        <thead>
          <tr className="text-gray-500 border-b border-border">
            <th className="text-left py-1 px-2 font-medium w-2/5">Header</th>
            <th className="text-left py-1 px-2 font-medium">Value</th>
          </tr>
        </thead>
        <tbody>
          {entries.map(([key, value]) => (
            <tr key={key} className="border-b border-border/40 hover:bg-surface-2 group">
              <td className="py-1.5 px-2 text-purple-400 font-mono">{key}</td>
              <td className="py-1.5 px-2 text-gray-300 font-mono break-all">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

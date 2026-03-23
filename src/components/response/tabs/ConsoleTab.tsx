import { useResponseStore } from '../../../stores/responseStore';
import { Terminal } from 'lucide-react';

export function ConsoleTab() {
  const { consoleLogs, testResults } = useResponseStore();

  if (!consoleLogs.length && !testResults.length) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-2">
        <Terminal size={20} className="text-gray-600" />
        <p className="text-xs text-gray-600">Console output and test results appear here</p>
      </div>
    );
  }

  return (
    <div className="overflow-y-auto p-2 flex flex-col gap-1">
      {testResults.length > 0 && (
        <div className="mb-2">
          <p className="text-xs text-gray-500 font-medium mb-1">Test Results</p>
          {testResults.map((t, i) => (
            <div key={i} className={`flex items-center gap-2 text-xs py-1 px-2 rounded ${t.passed ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
              <span>{t.passed ? '✓' : '✗'}</span>
              <span>{t.name}</span>
              {!t.passed && t.error && <span className="text-gray-400 text-[10px]">— {t.error}</span>}
            </div>
          ))}
        </div>
      )}
      {consoleLogs.length > 0 && (
        <div>
          <p className="text-xs text-gray-500 font-medium mb-1">Console</p>
          {consoleLogs.map((log, i) => (
            <div key={i} className={`text-xs font-mono py-0.5 px-2 ${log.startsWith('[error]') ? 'text-red-400' : log.startsWith('[warn]') ? 'text-yellow-400' : 'text-gray-300'}`}>
              {log}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import Editor from '@monaco-editor/react';
import { useRequestStore } from '../../../stores/requestStore';

const PLACEHOLDER = `// Pre-request script runs before the request is sent.
// Available: pm.environment.get/set, pm.globals.get/set
// Example:
// pm.environment.set("token", "my-token");
// console.log("Request URL:", pm.request?.url);
`;

export function PreRequestTab() {
  const { preRequestScript, setPreRequestScript } = useRequestStore();

  return (
    <Editor
      height="100%"
      defaultLanguage="javascript"
      value={preRequestScript || PLACEHOLDER}
      onChange={(v) => {
        const val = v ?? '';
        setPreRequestScript(val === PLACEHOLDER ? '' : val);
      }}
      theme="vs-dark"
      options={{
        minimap: { enabled: false },
        fontSize: 12,
        lineNumbers: 'on',
        scrollBeyondLastLine: false,
        wordWrap: 'on',
        tabSize: 2,
      }}
    />
  );
}

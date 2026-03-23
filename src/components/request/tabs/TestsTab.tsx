import Editor from '@monaco-editor/react';
import { useRequestStore } from '../../../stores/requestStore';

const PLACEHOLDER = `// Tests run after the response is received.
// pm.test("Status is 200", () => {
//   pm.expect(pm.response.status).to.equal(200);
// });
// pm.test("Response has data", () => {
//   const json = pm.response.json();
//   pm.expect(json).to.be.a("object");
// });
`;

export function TestsTab() {
  const { testScript, setTestScript } = useRequestStore();

  return (
    <Editor
      height="100%"
      defaultLanguage="javascript"
      value={testScript || PLACEHOLDER}
      onChange={(v) => {
        const val = v ?? '';
        setTestScript(val === PLACEHOLDER ? '' : val);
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

import Editor from '@monaco-editor/react';
import { useRequestStore } from '../../../stores/requestStore';
import { KeyValueEditor } from '../KeyValueEditor';
import type { BodyType } from '../../../types';

const BODY_TYPES: { value: BodyType; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'json', label: 'JSON' },
  { value: 'form-data', label: 'Form Data' },
  { value: 'urlencoded', label: 'URL Encoded' },
  { value: 'raw', label: 'Raw' },
];

export function BodyTab() {
  const { body, setBodyType, setBody, setFormDataItem, addFormDataItem, removeFormDataItem, setUrlencodedItem, addUrlencodedItem, removeUrlencodedItem } = useRequestStore();

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-1 p-2 border-b border-border flex-shrink-0">
        {BODY_TYPES.map((t) => (
          <button
            key={t.value}
            onClick={() => setBodyType(t.value)}
            className={`text-xs px-2.5 py-1 rounded transition-colors ${body.type === t.value ? 'bg-surface-3 text-white' : 'text-gray-400 hover:text-gray-200'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 min-h-0">
        {body.type === 'none' && (
          <div className="flex items-center justify-center h-full">
            <p className="text-xs text-gray-500">No body. Select a body type above.</p>
          </div>
        )}

        {(body.type === 'json' || body.type === 'raw') && (
          <Editor
            height="100%"
            defaultLanguage={body.type === 'json' ? 'json' : 'plaintext'}
            language={body.type === 'json' ? 'json' : 'plaintext'}
            value={body.content}
            onChange={(v) => setBody({ content: v ?? '' })}
            theme="vs-dark"
            options={{
              minimap: { enabled: false },
              fontSize: 12,
              lineNumbers: 'on',
              scrollBeyondLastLine: false,
              wordWrap: 'on',
              formatOnPaste: true,
              tabSize: 2,
            }}
          />
        )}

        {body.type === 'form-data' && (
          <KeyValueEditor
            pairs={body.formData}
            onChange={setFormDataItem}
            onAdd={addFormDataItem}
            onRemove={removeFormDataItem}
            keyPlaceholder="Key"
            valuePlaceholder="Value"
          />
        )}

        {body.type === 'urlencoded' && (
          <KeyValueEditor
            pairs={body.urlencoded}
            onChange={setUrlencodedItem}
            onAdd={addUrlencodedItem}
            onRemove={removeUrlencodedItem}
            keyPlaceholder="Key"
            valuePlaceholder="Value"
          />
        )}
      </div>
    </div>
  );
}

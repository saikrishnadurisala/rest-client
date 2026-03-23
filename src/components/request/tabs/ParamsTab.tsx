import { useRequestStore } from '../../../stores/requestStore';
import { KeyValueEditor } from '../KeyValueEditor';

export function ParamsTab() {
  const { params, setParam, addParam, removeParam, syncParamsToUrl } = useRequestStore();

  const handleChange = (id: string, field: keyof import('../../../types').KeyValuePair, value: string | boolean) => {
    setParam(id, field as 'key' | 'value' | 'enabled', value);
    // Sync on next tick to avoid stale state
    setTimeout(() => syncParamsToUrl(), 0);
  };

  const handleAdd = () => {
    addParam();
  };

  return (
    <KeyValueEditor
      pairs={params}
      onChange={handleChange}
      onAdd={handleAdd}
      onRemove={(id) => { removeParam(id); setTimeout(() => syncParamsToUrl(), 0); }}
      keyPlaceholder="Parameter"
      valuePlaceholder="Value"
    />
  );
}

import { useEnvironmentStore } from '../stores/environmentStore';
import { substituteVariables } from '../utils/variables';

export function useVariableSubstitution() {
  const getActiveVariables = useEnvironmentStore((s) => s.getActiveVariables);

  return (text: string): string => {
    const vars = getActiveVariables();
    return substituteVariables(text, vars);
  };
}

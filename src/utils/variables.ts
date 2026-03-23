/**
 * Substitutes {{variableName}} placeholders in a string with values from the provided map.
 */
export function substituteVariables(text: string, variables: Record<string, string>): string {
  return text.replace(/\{\{([^}]+)\}\}/g, (match, key) => {
    const trimmed = key.trim();
    return Object.prototype.hasOwnProperty.call(variables, trimmed) ? variables[trimmed] : match;
  });
}

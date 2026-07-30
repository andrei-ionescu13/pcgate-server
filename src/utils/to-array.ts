export const toArray = (value: unknown | unknown[]) => {
  if (value == null) return [];
  return Array.isArray(value) ? value : [value];
};

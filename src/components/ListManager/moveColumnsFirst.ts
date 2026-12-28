/**
 * Returns a copy of `columns` with the given `pinnedKeys` moved to the front
 * (in their `pinnedKeys` order), keeping every remaining column's relative
 * order. Used to keep "locked" table columns in their leading positions
 * regardless of drag-and-drop ordering — e.g. the Systems table Name column,
 * which is first, sticky, and resizable by design (RHINENG-34467).
 */
export const moveColumnsFirst = <T extends { key: string }>(
  columns: readonly T[],
  pinnedKeys: readonly string[],
): T[] => {
  if (pinnedKeys.length === 0) {
    return [...columns];
  }

  const pinned = pinnedKeys
    .map((key) => columns.find((column) => column.key === key))
    .filter((column): column is T => column !== undefined);
  const rest = columns.filter((column) => !pinnedKeys.includes(column.key));

  return [...pinned, ...rest];
};

import { moveColumnsFirst } from './moveColumnsFirst';

const col = (key: string) => ({ key });

describe('moveColumnsFirst', () => {
  it('moves pinned keys to the front in their declared order', () => {
    const columns = ['a', 'b', 'c', 'd'].map(col);
    expect(
      moveColumnsFirst(columns, ['c', 'a']).map((column) => column.key),
    ).toEqual(['c', 'a', 'b', 'd']);
  });

  it('keeps trailing columns in their relative order', () => {
    const columns = ['name', 'updated', 'group', 'os'].map(col);
    expect(
      moveColumnsFirst(columns, ['name']).map((column) => column.key),
    ).toEqual(['name', 'updated', 'group', 'os']);
  });

  it('returns an equivalent copy when no keys are pinned', () => {
    const columns = ['a', 'b'].map(col);
    const result = moveColumnsFirst(columns, []);
    expect(result).not.toBe(columns);
    expect(result.map((column) => column.key)).toEqual(['a', 'b']);
  });

  it('ignores pinned keys that are not present', () => {
    const columns = ['a', 'b'].map(col);
    expect(
      moveColumnsFirst(columns, ['missing', 'a']).map((column) => column.key),
    ).toEqual(['a', 'b']);
  });

  it('does not mutate the input', () => {
    const columns = ['a', 'b', 'c'].map(col);
    moveColumnsFirst(columns, ['c']);
    expect(columns.map((column) => column.key)).toEqual(['a', 'b', 'c']);
  });
});

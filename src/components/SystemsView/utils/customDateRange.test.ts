import {
  formatDateRange,
  toDisplayDateRange,
  toStoredCustomRange,
} from './customDateRange';

/** Local calendar day of an instant, without going through the ISO string. */
const localDay = (iso: string) => {
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

describe('customDateRange', () => {
  it('round-trips a date-picker range through the stored UTC bounds', () => {
    const picked = { start: '2025-01-01', end: '2025-01-05' };

    expect(toDisplayDateRange(toStoredCustomRange(picked))).toEqual(picked);
  });

  it('stores the local day boundaries the picker selected', () => {
    const stored = toStoredCustomRange({
      start: '2025-01-01',
      end: '2025-01-05',
    });

    expect(localDay(stored.start as string)).toBe('2025-01-01');
    expect(localDay(stored.end as string)).toBe('2025-01-05');
    expect(new Date(stored.start as string).getHours()).toBe(0);
    expect(new Date(stored.end as string).getHours()).toBe(23);
  });

  it('reads a bound back as its local day, not its UTC day', () => {
    // Slicing the ISO string would report the UTC day, which drifts whenever the
    // browser offset pushes a day boundary across midnight UTC.
    const stored = { start: '2025-01-01T05:00:00.000Z', end: undefined };

    expect(toDisplayDateRange(stored).start).toBe(localDay(stored.start));
  });

  it('leaves missing bounds undefined', () => {
    expect(toDisplayDateRange(null)).toEqual({
      start: undefined,
      end: undefined,
    });
    expect(toStoredCustomRange({})).toEqual({
      start: undefined,
      end: undefined,
    });
  });

  it('keeps a half-open range half-open', () => {
    expect(toStoredCustomRange({ start: '2025-01-01' }).end).toBeUndefined();
    expect(toStoredCustomRange({ end: '2025-01-05' }).start).toBeUndefined();
  });
});

describe('formatDateRange', () => {
  /** Chips are written from picked dates, so start from the picker's values. */
  const stored = (start?: string, end?: string) =>
    toStoredCustomRange({ start, end });
  const thisYear = new Date().getFullYear();

  it('omits the year while the range sits in the current one', () => {
    expect(
      formatDateRange(stored(`${thisYear}-10-01`, `${thisYear}-10-15`)),
    ).toBe('Oct 1 – Oct 15');
  });

  it('spells out the year once a bound falls outside it', () => {
    expect(formatDateRange(stored('2019-10-01', '2019-10-15'))).toBe(
      'Oct 1, 2019 – Oct 15, 2019',
    );
    expect(formatDateRange(stored('2019-12-20', `${thisYear}-01-05`))).toBe(
      `Dec 20, 2019 – Jan 5, ${thisYear}`,
    );
  });

  it('reads an open-ended range as a direction', () => {
    expect(formatDateRange(stored(`${thisYear}-10-01`))).toBe('From Oct 1');
    expect(formatDateRange(stored(undefined, `${thisYear}-10-15`))).toBe(
      'Until Oct 15',
    );
  });

  it('has nothing to say about an empty range', () => {
    expect(formatDateRange(null)).toBeUndefined();
    expect(formatDateRange({})).toBeUndefined();
  });
});

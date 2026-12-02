import moment from 'moment';
import type { LastSeenCustomRange } from '../types';

type DateRange = { start?: string; end?: string };

/** What the DatePicker reads and writes. */
const DATE_FORMAT = 'YYYY-MM-DD';

/** Reads the calendar date out of a stored bound. */
const toDateInputValue = (isoString?: string): string | undefined =>
  isoString ? isoString.split('T')[0] : undefined;

/** Converts a stored custom range (UTC ISO bounds) into date-picker values. */
export const toDisplayDateRange = (range: LastSeenCustomRange): DateRange => ({
  start: toDateInputValue(range?.start),
  end: toDateInputValue(range?.end),
});

/** Converts local date-picker values into a stored custom range (UTC ISO bounds). */
export const toStoredCustomRange = (range: DateRange): DateRange => ({
  start: range?.start
    ? moment(range.start, DATE_FORMAT).startOf('day').toISOString()
    : undefined,
  end: range?.end
    ? moment(range.end, DATE_FORMAT).endOf('day').toISOString()
    : undefined,
});

const EN_DASH = '–';

/**
 * Renders a stored custom range for the applied-filter chip, so the chip says
 * which dates are in force instead of just `Custom`.
 *
 * The year shows only when a bound falls outside the current one — `Oct 1 – Oct
 * 15` reads better than `Oct 1, 2026 – Oct 15, 2026`, and the chips sit in a
 * crowded toolbar.
 *
 *  @param range - Stored range (UTC ISO bounds), as held for a `custom` selection.
 *  @returns     Chip text, or `undefined` when neither bound is set.
 */
export const formatDateRange = (
  range: LastSeenCustomRange,
): string | undefined => {
  // Read through toDisplayDateRange so the chip can never name a different day
  // from the one in the picker, whichever calendar date that read yields.
  const picked = toDisplayDateRange(range);
  const start = picked.start ? moment(picked.start, DATE_FORMAT) : undefined;
  const end = picked.end ? moment(picked.end, DATE_FORMAT) : undefined;

  if (!start && !end) {
    return undefined;
  }

  const currentYear = moment().year();
  const spansAnotherYear = [start, end].some(
    (bound) => bound && bound.year() !== currentYear,
  );
  const format = spansAnotherYear ? 'MMM D, YYYY' : 'MMM D';

  if (start && end) {
    return `${start.format(format)} ${EN_DASH} ${end.format(format)}`;
  }

  return start
    ? `From ${start.format(format)}`
    : `Until ${end?.format(format)}`;
};

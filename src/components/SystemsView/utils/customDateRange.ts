import moment from 'moment';
import type { LastScanCustomRange, LastSeenCustomRange } from '../types';

type DateRange = { start?: string; end?: string };

/**
 * Converts a stored UTC instant back into the local calendar date the
 * DatePicker expects. A naive `split('T')` on the ISO string reads the UTC
 * date, which is off by a day from the local date whenever the browser's
 * timezone offset pushes midnight across the UTC day boundary.
 */
const toLocalDateInputValue = (isoString?: string): string | undefined =>
  isoString ? moment(isoString).format('YYYY-MM-DD') : undefined;

/** Converts a stored custom range (UTC ISO bounds) into local date-picker values. */
export const toDisplayDateRange = (
  range: LastSeenCustomRange | LastScanCustomRange,
): DateRange => ({
  start: toLocalDateInputValue(range?.start),
  end: toLocalDateInputValue(range?.end),
});

/** Converts local date-picker values into a stored custom range (UTC ISO bounds). */
export const toStoredCustomRange = (range: DateRange): DateRange => ({
  start: range?.start
    ? moment(range.start).startOf('day').toISOString()
    : undefined,
  end: range?.end ? moment(range.end).endOf('day').toISOString() : undefined,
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
  range: LastSeenCustomRange | LastScanCustomRange,
): string | undefined => {
  const start = range?.start ? moment(range.start) : undefined;
  const end = range?.end ? moment(range.end) : undefined;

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

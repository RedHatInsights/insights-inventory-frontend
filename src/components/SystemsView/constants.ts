import moment from 'moment';
import { defineMessages } from 'react-intl';

/** URL query key / DataView `filterId` for workspace filter (`GET /hosts?group_id=`). */
export const SYSTEMS_VIEW_WORKSPACE_FILTER_PARAM = 'group_id';

/** URL query key / DataView `filterId` for the name-valued workspace filter (`group_name`). */
export const SYSTEMS_VIEW_WORKSPACE_NAME_FILTER_PARAM = 'group_name';

/** Display text for the ungrouped hosts workspace in filters and chips. */
export const UNGROUPED_HOSTS_LABEL = 'Ungrouped hosts';

export const FILTER_DROPDOWN_WIDTH = '300px';

export const LOADER_ID = 'loader';

const DATE_RANGE_KEYS = [
  'last24',
  '24more',
  '7more',
  '15more',
  '30more',
  'custom',
] as const;

/** Preset key shared by every relative-date filter (Last seen, Last scan, ...). */
export type DateRangeKey = (typeof DATE_RANGE_KEYS)[number];

const DATE_RANGE_KEY_SET = new Set<string>(DATE_RANGE_KEYS);

const isDateRangeKey = (key: string): key is DateRangeKey =>
  DATE_RANGE_KEY_SET.has(key);

/**
 * Normalizes URL/state (string, or invalid) to a single valid key or cleared.
 * Shared by every relative-date filter (Last seen, Last scan, ...).
 *
 *  @param value - Raw filter value from filters or URL parsing.
 *  @returns     A valid date-range key, or empty string when unset/invalid.
 */
export const normalizeDateRangeFilterValue = (
  value: unknown,
): DateRangeKey | '' => {
  return typeof value === 'string' && isDateRangeKey(value) ? value : '';
};

/**
 * Fresh moment() per call — use when building API params, not at module load.
 * Shared by every relative-date filter (Last seen, Last scan, ...); the
 * presets are the same relative-date buckets regardless of which date field
 * they end up bounding.
 *
 *  @param key - Preset or `custom` (custom returns empty bounds; use separate state for dates).
 *  @returns   ISO bounds for the filter, with optional `start` and `end`.
 */
export const resolveDateRangeBounds = (
  key: DateRangeKey,
): { start?: string; end?: string } => {
  switch (key) {
    case 'last24':
      return {
        start: moment().subtract(1, 'days').toISOString(),
        end: moment().toISOString(),
      };
    case '24more':
      return { end: moment().subtract(1, 'days').toISOString() };
    case '7more':
      return { end: moment().subtract(7, 'days').toISOString() };
    case '15more':
      return { end: moment().subtract(15, 'days').toISOString() };
    case '30more':
      return { end: moment().subtract(30, 'days').toISOString() };
    case 'custom':
      return {};
  }
};

/**
 * Fresh moment() per call — inverse of resolveDateRangeBounds. Shared by every
 * relative-date filter (Last seen, Last scan, ...).
 *
 * Saved view configs persist only the concrete bound dates, not the original
 * preset key, so restoring the UI requires classifying those dates back to a
 * key to repaint the filter's dropdown.
 *
 *  @param start - Saved start bound, if any.
 *  @param end   - Saved end bound, if any.
 *  @returns     A date-range key (single bound → closest preset by age), or empty when none.
 */
export const resolveDateRangeKeyFromBounds = (
  start: string | undefined,
  end: string | undefined,
): DateRangeKey | '' => {
  if (!start && !end) return '';

  // Custom ranges come from the date pickers, which snap to day boundaries
  // (start → startOf day, end → endOf day). Presets use arbitrary now-based times,
  // so a day-aligned bound on either side is a custom selection.
  const isStartAligned =
    start !== undefined && moment(start).startOf('day').toISOString() === start;
  const isEndAligned =
    end !== undefined && moment(end).endOf('day').toISOString() === end;

  if (start && end) {
    return isStartAligned && isEndAligned ? 'custom' : 'last24';
  }

  if (isStartAligned || isEndAligned) {
    return 'custom';
  }

  const bound = (end ?? start) as string;
  const daysAgo = moment().diff(moment(bound), 'days');
  const presets: { key: DateRangeKey; days: number }[] = [
    { key: '24more', days: 1 },
    { key: '7more', days: 7 },
    { key: '15more', days: 15 },
    { key: '30more', days: 30 },
  ];
  return presets.reduce((closest, preset) =>
    Math.abs(preset.days - daysAgo) < Math.abs(closest.days - daysAgo)
      ? preset
      : closest,
  ).key;
};

/** A preset entry for a date-range filter's dropdown; `TKey` is that filter's own preset-key union. */
export type DateRangeOption<TKey extends string = DateRangeKey> = {
  label: string;
  key: TKey;
  message?: { id: string; defaultMessage: string };
};

const relativeDateRangeMessages = defineMessages({
  withinLast24Hours: {
    id: 'inventory.filters.last-seen.options.within-last-24-hours',
    defaultMessage: 'Within the last 24 hours',
  },
  moreThan1DayAgo: {
    id: 'inventory.filters.last-seen.options.more-than-1-day-ago',
    defaultMessage: 'More than 1 day ago',
  },
  moreThan7DaysAgo: {
    id: 'inventory.filters.last-seen.options.more-than-7-days-ago',
    defaultMessage: 'More than 7 days ago',
  },
  moreThan15DaysAgo: {
    id: 'inventory.filters.last-seen.options.more-than-15-days-ago',
    defaultMessage: 'More than 15 days ago',
  },
  moreThan30DaysAgo: {
    id: 'inventory.filters.last-seen.options.more-than-30-days-ago',
    defaultMessage: 'More than 30 days ago',
  },
  custom: {
    id: 'inventory.filters.last-seen.options.custom',
    defaultMessage: 'Custom',
  },
});

/** Shared relative-date presets, reused by every date-range filter (Last seen, Last scan, ...). */
export const RELATIVE_DATE_RANGE_OPTIONS: DateRangeOption<DateRangeKey>[] = [
  {
    label: relativeDateRangeMessages.withinLast24Hours.defaultMessage,
    key: 'last24',
    message: relativeDateRangeMessages.withinLast24Hours,
  },
  {
    label: relativeDateRangeMessages.moreThan1DayAgo.defaultMessage,
    key: '24more',
    message: relativeDateRangeMessages.moreThan1DayAgo,
  },
  {
    label: relativeDateRangeMessages.moreThan7DaysAgo.defaultMessage,
    key: '7more',
    message: relativeDateRangeMessages.moreThan7DaysAgo,
  },
  {
    label: relativeDateRangeMessages.moreThan15DaysAgo.defaultMessage,
    key: '15more',
    message: relativeDateRangeMessages.moreThan15DaysAgo,
  },
  {
    label: relativeDateRangeMessages.moreThan30DaysAgo.defaultMessage,
    key: '30more',
    message: relativeDateRangeMessages.moreThan30DaysAgo,
  },
  {
    label: relativeDateRangeMessages.custom.defaultMessage,
    key: 'custom',
    message: relativeDateRangeMessages.custom,
  },
];

export const SORT_URL_PARAM = 'sort';

export const SORT_DIR_URL_PARAM = 'sort_dir';

const ADVISORY_AVAILABLE = 'advisory_available=true';
const RULE_PRESENCE = 'rule_presence=true';
const KNOWN_EXPLOIT = 'known_exploit=true';

export const VULNERABILITY_LINK_SEARCH = {
  criticalCves: `${ADVISORY_AVAILABLE}&impact=7`,
  importantCves: `${ADVISORY_AVAILABLE}&impact=5`,
  moderateCves: `${ADVISORY_AVAILABLE}&impact=4`,
  lowCves: `${ADVISORY_AVAILABLE}&impact=2`,
  cvesWithSecurityRules: `${ADVISORY_AVAILABLE}&${RULE_PRESENCE}`,
  cvesWithKnownExploits: `${ADVISORY_AVAILABLE}&${KNOWN_EXPLOIT}`,
} as const;

export const EMPTY_SERVICES: string[] = [];

import type { DateRangeOption } from '../constants';
import type { ConsumerAppName } from '../types';
import type { DateRangeFilterSpec } from './types';

export interface DateRangeFilterSpecOptions<TKey extends string> {
  filterId: string;
  title: string;
  placeholder: string;
  ouiaId: string;
  appName?: ConsumerAppName;
  options: DateRangeOption<TKey>[];
  /** Chip category text, when it must differ from `title`. */
  chipTitle?: string;
}

/**
 * Builds a date filter: the shared relative-date presets, a `Custom` range
 * picker that shows only while this filter is the selected attribute, and a
 * chip naming the selection.
 *
 * Another date filter is one more call — no toolbar plumbing, provider state,
 * or range accessor to add. `DateRangeToolbarFilter` renders the whole thing,
 * so the spec carries identity and nothing else; the fold reads the dates from
 * `customDateRanges` under this `filterId`.
 *
 *  @param options - Identity and toolbar copy.
 *  @returns       A `date-range` filter spec for the shared catalog.
 */
export const dateRangeFilterSpec = <TKey extends string>({
  filterId,
  title,
  placeholder,
  ouiaId,
  appName,
  options,
  chipTitle,
}: DateRangeFilterSpecOptions<TKey>): DateRangeFilterSpec<TKey> => ({
  type: 'date-range',
  appName,
  filterId,
  title,
  defaultValue: '',
  placeholder,
  ouiaId,
  options,
  chipTitle,
  getValue: (filters, ctx) => ({
    key: typeof filters[filterId] === 'string' ? filters[filterId] : '',
    range: ctx.customDateRanges[filterId] ?? null,
  }),
});

export default dateRangeFilterSpec;

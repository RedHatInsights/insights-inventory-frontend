import type { ConsumerAppName } from '../types';
import type { DateRangeFilterSpec } from './types';

export interface DateRangeFilterSpecOptions {
  filterId: string;
  title: string;
  placeholder: string;
  ouiaId: string;
  appName?: ConsumerAppName;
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
export const dateRangeFilterSpec = ({
  filterId,
  title,
  placeholder,
  ouiaId,
  appName,
}: DateRangeFilterSpecOptions): DateRangeFilterSpec => ({
  type: 'date-range',
  appName,
  filterId,
  title,
  defaultValue: '',
  placeholder,
  ouiaId,
  getValue: (filters, ctx) => ({
    key: typeof filters[filterId] === 'string' ? filters[filterId] : '',
    range: ctx.customDateRanges[filterId] ?? null,
  }),
});

export default dateRangeFilterSpec;

import type { ConsumerAppName, LastSeenCustomRange } from '../types';
import type { DateRangeFilterSpec, FilterSelectContext } from './types';

export interface DateRangeFilterSpecOptions {
  filterId: string;
  title: string;
  placeholder: string;
  ouiaId: string;
  appName?: ConsumerAppName;
  /**
   * Reads this filter's custom range out of the select context for the API
   * fold. The toolbar half is generic, but each date filter still maps onto its
   * own query params, so the binding stays explicit.
   */
  selectRange: (ctx: FilterSelectContext) => LastSeenCustomRange;
}

/**
 * Builds a date filter: the shared relative-date presets, a `Custom` range
 * picker that shows only while this filter is the selected attribute, and a
 * chip naming the selection.
 *
 * Another date filter is one more call — there is no per-filter toolbar
 * plumbing or provider state to add. `DateRangeToolbarFilter` renders the
 * whole thing, so the spec carries identity and the API accessor, nothing else.
 *
 *  @param options - Identity, toolbar copy, and the range accessor.
 *  @returns       A `date-range` filter spec for the shared catalog.
 */
export const dateRangeFilterSpec = ({
  filterId,
  title,
  placeholder,
  ouiaId,
  appName,
  selectRange,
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
    range: selectRange(ctx),
  }),
});

export default dateRangeFilterSpec;

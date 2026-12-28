import type { ToolbarLabel } from '@patternfly/react-core';
import type { DateRangeKey, DateRangeOption } from '../constants';
import type {
  ConsumerAppName,
  CustomDateRanges,
  DateRangeValue,
  SystemsViewFilterState,
} from '../types';
import type { Resolve } from '../../../types/utility-types';
import type { DataViewCustomFilterProps } from './DataViewCustomFilter';

export type FilterMessageDescriptor = {
  id: string;
  defaultMessage: string;
};

export type FilterMessages = {
  title?: FilterMessageDescriptor;
  chipTitle?: FilterMessageDescriptor;
  placeholder?: FilterMessageDescriptor;
};

export type FilterOption = {
  /** Filter option label */
  label: React.ReactNode;
  /** Catalog-backed label for this option, when supplied. */
  message?: FilterMessageDescriptor;
  /** Filter option value */
  value: string;
};

/**
 * Extra state `selectValue` may read that is not on the URL UI bag. Date
 * filters keep their custom dates off the URL, so the fold reads them from
 * here, keyed by `filterId`.
 */
export type FilterSelectContext = {
  customDateRanges: CustomDateRanges;
};

/**
 * Fold value for a relative-date filter (Last seen, Last scan, ...): URL/UI
 * still stores the `DateRangeKey`, while `updateFilterParams` later receives
 * the key plus the in-memory custom range. Named for its original use (Last
 * seen); kept as-is since it's part of this module's public type exports.
 */
export type LastSeenSelectValue = {
  key: DateRangeKey | '';
  range: DateRangeValue;
};

type FilterIdentity = {
  filterId: string;
  title?: string;
  messages?: FilterMessages;
  /**
   * Service this filter comes from. Heads the filter's group in the attribute
   * dropdown when `showFilterGroups` is enabled; carries no weight in the
   * query or in the applied-filter chips. Optional — omitting it places the
   * filter in the ungrouped section.
   */
  appName?: ConsumerAppName;
  /** When set, SystemsView debounces this key in the fetch */
  debounceMs?: number;
  /**
   * Maps the URL/UI bag plus extra context to the value the later
   * `updateFilterParams` fold should see. When set, that return value is
   * used as-is (including `undefined`). When omitted, the fold uses
   * `filters[filterId]`.
   */
  getValue?: (
    filters: SystemsViewFilterState,
    ctx: FilterSelectContext,
  ) => unknown;
};

/**
 * Consumer adapter passed to `bindFilter`, named catalog factories, and `catalog.custom`
 * while `TValue` is still known.
 */
export type FilterBinding<
  TFilterParams,
  TValue,
  TFilterProps extends object = Record<string, never>,
> = {
  updateFilterParams: (params: TFilterParams, value: TValue) => TFilterParams;
  /** Extra props forwarded to a custom filter component. */
  filterProps?: TFilterProps;
};

export type TextFilterSpec = FilterIdentity & {
  type: 'text';
  /** Starting value and clear target for this key */
  defaultValue: string;
  chipTitle?: string;
  placeholder?: string;
};

export type CheckboxFilterSpec = FilterIdentity & {
  type: 'checkbox';
  /** Starting value and clear target for this key */
  defaultValue: string[];
  placeholder?: string;
  options: FilterOption[];
};

export type SingleSelectFilterSpec = FilterIdentity & {
  type: 'single-select';
  /** Starting value and clear target for this key */
  defaultValue: string[];
  placeholder?: string;
  options: FilterOption[];
};

export type CustomFilterSpec<
  TValue extends string | string[] = string | string[],
> = FilterIdentity & {
  type: 'custom';
  /** Starting value and clear target for this key */
  defaultValue: TValue;
  placeholder?: string;
  ouiaId?: string;
  isMultiGroup?: boolean;
  filterComponent: DataViewCustomFilterProps<TValue>['filterComponent'];
  createLabel: DataViewCustomFilterProps<TValue>['createLabel'];
  deleteLabel?: DataViewCustomFilterProps<TValue>['deleteLabel'];
};

/**
 * Relative-date presets plus `Custom`. The URL holds only the preset key; the
 * dates live in the provider's `customDateRanges` under this `filterId`.
 * `DateRangeToolbarFilter` renders the control and its chip, so there is no
 * component or label function to supply. Build one with `dateRangeFilterSpec`.
 */
export type DateRangeFilterSpec<TKey extends string = DateRangeKey> =
  FilterIdentity & {
    type: 'date-range';
    /** Starting value and clear target; the preset key, never dates. */
    defaultValue: TKey | '';
    placeholder?: string;
    ouiaId: string;
    /** Preset options for the dropdown and chip label. Set by `dateRangeFilterSpec`. */
    options: DateRangeOption<TKey>[];
  };

export type FilterSpec =
  | TextFilterSpec
  | CheckboxFilterSpec
  | SingleSelectFilterSpec
  | DateRangeFilterSpec<DateRangeKey>
  | CustomFilterSpec<string[]>
  | CustomFilterSpec<DateRangeKey | ''>;

/**
 * Runtime toolbar filter. `TValue` is erased so mixed-filter arrays type-check;
 * `TFilterParams` stays so every filter in a view writes the same params type.
 */
export type BoundFilter<TFilterParams = unknown> = Resolve<
  FilterSpec & {
    updateFilterParams: (
      params: TFilterParams,
      value: unknown,
    ) => TFilterParams;
    filterProps?: Record<string, unknown>;
  }
>;

export const isToolbarLabel = (
  label: string | ToolbarLabel,
): label is ToolbarLabel => typeof label === 'object' && 'key' in label;

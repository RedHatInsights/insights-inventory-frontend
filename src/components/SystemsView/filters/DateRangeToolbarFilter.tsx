import React from 'react';
import { ToolbarFilter } from '@patternfly/react-core';
import DateRangeFilter from './DateRangeFilter';
import { useDataViewFiltersContext } from '../DataViewFiltersContext';
import { formatDateRange } from '../utils/customDateRange';
import type { DateRangeOption } from '../constants';

export interface DateRangeToolbarFilterProps<TKey extends string = string> {
  /** Keys this filter's stored range; also what PatternFly lists it under. */
  filterId: string;
  /** Attribute name, used for the dropdown entry. */
  title: string;
  /** Chip category text, when it must differ from `title`. Falls back to `title`. */
  chipTitle?: string;
  placeholder?: string;
  ouiaId?: string;
  /** Injected by `DataViewFilters`: the preset key held on the URL. */
  value?: TKey | '';
  /** Injected by `DataViewFilters`. */
  onChange?: (event?: React.MouseEvent, values?: TKey | '') => void;
  /** Injected by `DataViewFilters`: true while this is the chosen attribute. */
  showToolbarItem?: boolean;
  /** Preset options for the dropdown and chip label. */
  options: DateRangeOption<TKey>[];
}

/**
 * Owns its chip rather than going through `DataViewCustomFilter`, because the
 * chip has to name the dates in force — `Last seen: Oct 1 – Oct 15` rather than
 * a bare `Custom`, which says nothing once several date filters are applied.
 * Those dates never reach the URL value a generic custom filter is handed.
 */
export const DateRangeToolbarFilter = <TKey extends string = string>({
  filterId,
  title,
  chipTitle,
  placeholder,
  ouiaId = 'DateRangeToolbarFilter',
  value = '',
  onChange,
  showToolbarItem,
  options,
}: DateRangeToolbarFilterProps<TKey>) => {
  const { customDateRanges, setCustomDateRange } = useDataViewFiltersContext();
  const range = customDateRanges[filterId] ?? null;

  // Plain text, so the chip's own close button reads the same as the chip.
  const labelNode = () => {
    if (value === 'custom') {
      return formatDateRange(range) ?? 'Custom';
    }
    return options.find((option) => option.key === value)?.label;
  };
  const node = value ? labelNode() : undefined;

  return (
    <ToolbarFilter
      key={ouiaId}
      data-ouia-component-id={ouiaId}
      categoryName={{ key: filterId, name: chipTitle ?? title }}
      labels={node ? [{ key: filterId, node }] : []}
      deleteLabel={() => onChange?.(undefined, '')}
      showToolbarItem={showToolbarItem}
    >
      <DateRangeFilter<TKey>
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        range={range}
        onRangeChange={(next) => setCustomDateRange(filterId, next)}
        options={options}
      />
    </ToolbarFilter>
  );
};

export default DateRangeToolbarFilter;

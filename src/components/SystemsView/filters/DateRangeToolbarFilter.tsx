import React from 'react';
import { ToolbarFilter } from '@patternfly/react-core';
import DateRangeFilter from './DateRangeFilter';
import { useDataViewFiltersContext } from '../DataViewFiltersContext';
import { formatDateRange } from '../utils/customDateRange';
import { LAST_SEEN_OPTIONS, type LastSeenKey } from '../constants';

export interface DateRangeToolbarFilterProps {
  /** Keys this filter's stored range; also what PatternFly lists it under. */
  filterId: string;
  /** Attribute name, used for the dropdown entry and the chip category. */
  title: string;
  placeholder?: string;
  ouiaId?: string;
  /** Injected by `DataViewFilters`: the preset key held on the URL. */
  value?: LastSeenKey | '';
  /** Injected by `DataViewFilters`. */
  onChange?: (event?: React.MouseEvent, values?: LastSeenKey | '') => void;
  /** Injected by `DataViewFilters`: true while this is the chosen attribute. */
  showToolbarItem?: boolean;
}

/**
 * A date filter as PatternFly's toolbar wants it: the control plus its applied
 * chip.
 *
 * Owns its chip rather than going through `DataViewCustomFilter`, because the
 * chip has to name the dates in force — `Last seen: Oct 1 – Oct 15` rather than
 * a bare `Custom`, which says nothing once several date filters are applied.
 * Those dates never reach the URL value a generic custom filter is handed.
 */
export const DateRangeToolbarFilter = ({
  filterId,
  title,
  placeholder,
  ouiaId = 'DateRangeToolbarFilter',
  value = '',
  onChange,
  showToolbarItem,
}: DateRangeToolbarFilterProps) => {
  const { customDateRanges, setCustomDateRange } = useDataViewFiltersContext();
  const range = customDateRanges[filterId] ?? null;

  // Plain text, so the chip's own close button reads the same as the chip.
  const labelNode = () => {
    if (value === 'custom') {
      return formatDateRange(range) ?? 'Custom';
    }
    return LAST_SEEN_OPTIONS.find((option) => option.key === value)?.label;
  };
  const node = value ? labelNode() : undefined;

  return (
    <ToolbarFilter
      key={ouiaId}
      data-ouia-component-id={ouiaId}
      categoryName={title}
      labels={node ? [{ key: title, node }] : []}
      deleteLabel={() => onChange?.(undefined, '')}
      showToolbarItem={showToolbarItem}
    >
      <DateRangeFilter
        label={title}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        range={range}
        onRangeChange={(next) => setCustomDateRange(filterId, next)}
      />
    </ToolbarFilter>
  );
};

export default DateRangeToolbarFilter;

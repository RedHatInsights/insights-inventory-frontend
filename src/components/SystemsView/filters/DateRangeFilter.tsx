import React, { Ref, useState } from 'react';
import {
  Select,
  SelectOption,
  SelectList,
  MenuToggle,
  Split,
  SplitItem,
  MenuToggleElement,
} from '@patternfly/react-core';
import DateRangePicker from '../../filters/components/DateRangePicker';
import {
  toDisplayDateRange,
  toStoredCustomRange,
} from '../utils/customDateRange';
import { LAST_SEEN_OPTIONS, type LastSeenKey } from '../constants';
import type { LastSeenCustomRange } from '../types';

export interface DateRangeFilterProps {
  /** Names the filter in the picker's accessible labels, e.g. `Last seen`. */
  label: string;
  value?: LastSeenKey | '';
  placeholder?: string;
  onChange?: (event?: React.MouseEvent, values?: LastSeenKey | '') => void;
  /** Dates behind a `custom` selection; they never reach the URL. */
  range?: LastSeenCustomRange;
  onRangeChange?: (range: LastSeenCustomRange) => void;
}

/**
 * Relative-date presets plus a `Custom` range, shared by every date filter.
 *
 * The range picker renders inside the filter rather than beside the toolbar, so
 * it appears only while this filter is the selected attribute. Rendering it
 * outside meant every date filter on `custom` showed a picker at once, with
 * nothing to say which picker belonged to which filter.
 */
export const DateRangeFilter = ({
  label,
  value = '',
  placeholder = 'Filter by date',
  onChange,
  range = null,
  onRangeChange,
}: DateRangeFilterProps) => {
  const selectedLabel = value
    ? LAST_SEEN_OPTIONS.find((option) => option.key === value)?.label
    : undefined;

  const [isOpen, setIsOpen] = useState(false);

  const onSelect = (_event: unknown, selected: string) => {
    if (selected !== selectedLabel) {
      const option = LAST_SEEN_OPTIONS.find((o) => o.label === selected);
      if (option) {
        onChange?.(undefined, option.key);
      }
    }
    setIsOpen(false);
  };

  const toggle = (toggleRef: Ref<MenuToggleElement>) => (
    <MenuToggle
      ref={toggleRef}
      onClick={() => setIsOpen(!isOpen)}
      isExpanded={isOpen}
    >
      {selectedLabel ?? placeholder}
    </MenuToggle>
  );

  return (
    <Split>
      <SplitItem>
        <Select
          isOpen={isOpen}
          selected={selectedLabel}
          onSelect={onSelect}
          onOpenChange={setIsOpen}
          toggle={toggle}
          shouldFocusToggleOnSelect
        >
          <SelectList>
            {LAST_SEEN_OPTIONS.map((option) => (
              <SelectOption key={option.label} value={option.label}>
                {option.label}
              </SelectOption>
            ))}
          </SelectList>
        </Select>
      </SplitItem>
      {value === 'custom' && (
        <DateRangePicker
          label={label}
          dateRange={toDisplayDateRange(range)}
          onDateRangeChange={(next: { start?: string; end?: string }) =>
            onRangeChange?.(toStoredCustomRange(next))
          }
        />
      )}
    </Split>
  );
};

export default DateRangeFilter;

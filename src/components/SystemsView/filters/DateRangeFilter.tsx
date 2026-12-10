import React, { Ref, useEffect, useState } from 'react';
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
import type { DateRangeOption } from '../constants';
import type { DateRangeValue } from '../types';

export interface DateRangeFilterProps<TKey extends string = string> {
  value?: TKey | '';
  placeholder?: string;
  onChange?: (event?: React.MouseEvent, values?: TKey | '') => void;
  /** Dates behind a `custom` selection; they never reach the URL. */
  range?: DateRangeValue;
  onRangeChange?: (range: DateRangeValue) => void;
  /** Preset options for the dropdown. */
  options: DateRangeOption<TKey>[];
}

/**
 * Relative-date presets plus a `Custom` range, shared by every date filter.
 *
 * The range picker renders inside the filter rather than beside the toolbar, so
 * it appears only while this filter is the selected attribute. Rendering it
 * outside meant every date filter on `custom` showed a picker at once, with
 * nothing to say which picker belonged to which filter.
 */
export const DateRangeFilter = <TKey extends string = string>({
  value = '',
  placeholder = 'Filter by date',
  onChange,
  range = null,
  onRangeChange,
  options,
}: DateRangeFilterProps<TKey>) => {
  const selectedLabel = value
    ? options.find((option) => option.key === value)?.label
    : undefined;

  const [isOpen, setIsOpen] = useState(false);
  const [customConfirmed, setCustomConfirmed] = useState(false);

  useEffect(() => {
    if (value !== 'custom') {
      setCustomConfirmed(false);
    }
  }, [value]);

  const onSelect = (_event: unknown, selected: string) => {
    const option = options.find((o) => o.label === selected);
    if (option) {
      if (option.key === 'custom') {
        setCustomConfirmed(true);
      }
      if (selected !== selectedLabel) {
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
      {placeholder}
    </MenuToggle>
  );

  return (
    <Split hasGutter>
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
            {options.map((option) => (
              <SelectOption
                key={option.label}
                value={option.label}
                isSelected={option.key === value}
              >
                {option.label}
              </SelectOption>
            ))}
          </SelectList>
        </Select>
      </SplitItem>
      {value === 'custom' && customConfirmed && (
        <DateRangePicker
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

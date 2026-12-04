import React, { useState, useCallback } from 'react';
import { DatePicker, Split, SplitItem } from '@patternfly/react-core';
import PropTypes from 'prop-types';
import {
  startDateValidator,
  endDateValidator,
  isValidDateRange,
  isValidISODateStr,
} from './dateHelpers';

export const DateRangePicker = ({ dateRange, onDateRangeChange, label }) => {
  const [startDate, setStartDate] = useState(dateRange?.start);
  const [endDate, setEndDate] = useState(dateRange?.end);

  const startLabel = label ? `${label} start date` : 'Start date';
  const endLabel = label ? `${label} end date` : 'End date';

  const updateValidatedDateRange = useCallback(
    (start, end) => {
      if (start && !isValidISODateStr(start)) {
        return;
      }
      if (end && !isValidISODateStr(end)) {
        return;
      }

      let next = {};
      if (!start && end) {
        next = {
          start: undefined,
          end,
        };
      } else if (start && !end) {
        next = {
          start,
          end: undefined,
        };
      } else if (isValidDateRange(start, end)) {
        next = {
          start,
          end,
        };
      }
      onDateRangeChange(next);
    },
    [onDateRangeChange],
  );

  const onStartDateChange = useCallback(
    (_event, value) => {
      setStartDate(value);
      updateValidatedDateRange(value, endDate);
    },
    [endDate, updateValidatedDateRange],
  );

  const onEndDateChange = useCallback(
    (_event, value) => {
      setEndDate(value);
      updateValidatedDateRange(startDate, value);
    },
    [startDate, updateValidatedDateRange],
  );

  return (
    <SplitItem>
      <Split>
        {label && (
          <SplitItem style={{ padding: '6px 12px 0 0' }}>{label}</SplitItem>
        )}
        <SplitItem>
          <DatePicker
            value={startDate}
            invalidFormatText="Invalid date YYYY-MM-DD"
            onChange={onStartDateChange}
            aria-label={startLabel}
            validators={[startDateValidator(endDate ?? '')]}
            placeholder="Start"
          />
        </SplitItem>
        <SplitItem style={{ padding: '6px 12px 0 12px' }}>{'to'}</SplitItem>
        <SplitItem>
          <DatePicker
            value={endDate}
            invalidFormatText="Invalid date YYYY-MM-DD"
            onChange={onEndDateChange}
            rangeStart={startDate ? new Date(startDate) : new Date()}
            validators={[endDateValidator(startDate ?? '')]}
            aria-label={endLabel}
            placeholder="End"
          />
        </SplitItem>
      </Split>
    </SplitItem>
  );
};

DateRangePicker.propTypes = {
  dateRange: PropTypes.shape({
    start: PropTypes.string,
    end: PropTypes.string,
  }),
  onDateRangeChange: PropTypes.func.isRequired,
  /** Names the range in the UI and in both pickers' accessible names. */
  label: PropTypes.string,
};

export default DateRangePicker;

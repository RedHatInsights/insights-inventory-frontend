import { useIntl } from 'react-intl';
import { sharedMessages } from '../../../i18n/sharedMessages';
import React, { useState, useCallback } from 'react';
import { DatePicker, Split, SplitItem } from '@patternfly/react-core';
import PropTypes from 'prop-types';
import {
  startDateValidator,
  endDateValidator,
  isValidDateRange,
  isValidISODateStr,
} from './dateHelpers';

export const DateRangePicker = ({ dateRange, onDateRangeChange }) => {
  const intl = useIntl();
  const [startDate, setStartDate] = useState(dateRange?.start);
  const [endDate, setEndDate] = useState(dateRange?.end);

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
        <SplitItem>
          <DatePicker
            value={startDate}
            invalidFormatText={intl.formatMessage(
              sharedMessages.invalidIsoDate,
            )}
            onChange={onStartDateChange}
            aria-label={intl.formatMessage(sharedMessages.startDate)}
            validators={[startDateValidator(endDate ?? '', intl)]}
            placeholder={intl.formatMessage(sharedMessages.start)}
          />
        </SplitItem>
        <SplitItem style={{ padding: '6px 12px 0 12px' }}>
          {intl.formatMessage(sharedMessages.dateRangeTo)}
        </SplitItem>
        <SplitItem>
          <DatePicker
            value={endDate}
            invalidFormatText={intl.formatMessage(
              sharedMessages.invalidIsoDate,
            )}
            onChange={onEndDateChange}
            rangeStart={startDate ? new Date(startDate) : new Date()}
            validators={[endDateValidator(startDate ?? '', intl)]}
            aria-label={intl.formatMessage(sharedMessages.endDate)}
            placeholder={intl.formatMessage(sharedMessages.end)}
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
};

export default DateRangePicker;

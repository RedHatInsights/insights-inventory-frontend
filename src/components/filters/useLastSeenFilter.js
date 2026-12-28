import { formatOptionLabel } from './formatOptionLabel';
import { useIntl } from 'react-intl';
import { sharedMessages } from '../../i18n/sharedMessages';
import { useState } from 'react';
import {
  LAST_SEEN_CHIP,
  lastSeenFilterItems,
  lastSeenDefaults,
} from '../../Utilities/constants';
import moment from 'moment';
import { containsSpecialChars, UNIX_EPOCH } from './helpers.js';
const lastSeenLabels = new Map([
  ['last24', sharedMessages.lastSeenOption1],
  ['24more', sharedMessages.lastSeenOption2],
  ['7more', sharedMessages.lastSeenOption3],
  ['15more', sharedMessages.lastSeenOption4],
  ['30more', sharedMessages.lastSeenOption5],
  ['custom', sharedMessages.lastSeenOption6],
]);

export const lastSeenFilterState = { lastSeenFilter: [] };
export const LAST_SEEN_FILTER = 'LAST_SEEN_FILTER';
export const DEFAULT_DATE_LENGTH = 9;
export const lastSeenFilterReducer = (_state, { type, payload }) => ({
  ...(type === LAST_SEEN_FILTER && {
    lastSeenFilter: payload,
  }),
});

export const useLastSeenFilter = (
  [state, dispatch] = [lastSeenFilterState],
) => {
  const intl = useIntl();
  let [lastSeenStateValue, setLastSeenValue] = useState({});
  const lastSeenValue = dispatch ? state.lastSeenFilter : [lastSeenStateValue];
  const setValue = dispatch
    ? (newValue) => dispatch({ type: LAST_SEEN_FILTER, payload: newValue })
    : setLastSeenValue;

  const filter = {
    label: intl.formatMessage(sharedMessages.lastSeen),
    value: 'last_seen',
    type: 'singleSelect',
    filterValues: {
      value: lastSeenValue?.mark,
      onChange: (_e, mark) => setValue({ ...lastSeenDefaults[mark], mark }),
      items: lastSeenFilterItems.map((option) => ({
        ...option,
        label: formatOptionLabel(
          lastSeenLabels,
          intl,
          option.value,
          option.label,
        ),
      })),
    },
  };

  const chip =
    !Array.isArray(lastSeenValue) && lastSeenValue !== undefined
      ? [
          {
            category: intl.formatMessage(sharedMessages.lastSeen),
            type: LAST_SEEN_CHIP,
            chips: [
              lastSeenFilterItems.find(
                ({ value }) => value === lastSeenValue?.mark,
              ),
            ]
              .filter(Boolean)
              .map(({ value, label }) => ({
                name: formatOptionLabel(lastSeenLabels, intl, value, label),
              })),
          },
        ]
      : [];

  const [startDate, setStartDate] = useState(UNIX_EPOCH);
  const [endDate, setEndDate] = useState();
  const todaysDate = moment();

  const manageStartDate = (apiStartDate, apiEndDate) => {
    const newApiStartDate = apiStartDate;
    const newApiEndDate = apiEndDate;
    if (isNaN(newApiEndDate) && isNaN(newApiStartDate)) {
      setValue({
        ...lastSeenValue,
        lastCheckInStart: null,
        lastCheckInEnd: null,
      });
    } else if (
      newApiStartDate > newApiEndDate ||
      isNaN(newApiStartDate) ||
      newApiStartDate > todaysDate
    ) {
      setValue({
        ...lastSeenValue,
        lastCheckInStart: null,
        lastCheckInEnd: `${newApiEndDate.format('YYYY-MM-DD')}T23:59:00.000Z`,
      });
    } else {
      setValue({
        ...lastSeenValue,
        lastCheckInStart: `${newApiStartDate.format('YYYY-MM-DD')}T00:00:00.000Z`,
      });
    }
  };

  const manageEndDate = (apiStartDate, apiEndDate) => {
    const newApiStartDate = apiStartDate.startOf('day');
    const newApiEndDate = apiEndDate.endOf('day');

    if (isNaN(newApiEndDate) && isNaN(newApiStartDate)) {
      setValue({
        ...lastSeenValue,
        lastCheckInStart: null,
        lastCheckInEnd: null,
      });
    } else if (newApiStartDate > newApiEndDate || isNaN(newApiEndDate)) {
      setValue({
        ...lastSeenValue,
        lastCheckInStart: `${newApiStartDate.format('YYYY-MM-DD')}T00:00:00.000Z`,
        lastCheckInEnd: null,
      });
    } else {
      setValue({
        ...lastSeenValue,
        lastCheckInEnd: `${newApiEndDate.format('YYYY-MM-DD')}T23:59:00.000Z`,
      });
    }
  };

  //This date comes from patternfly component. This manages the 1st date picker
  const onFromChange = (_event, date) => {
    const newToDate = moment(endDate).endOf('day');
    const todaysDate = moment().endOf('day');
    const selectedFromDate = moment(date).startOf('day');

    if (
      (!containsSpecialChars(date) &&
        selectedFromDate < todaysDate &&
        date.length > DEFAULT_DATE_LENGTH &&
        selectedFromDate > UNIX_EPOCH) ||
      date.length === 0
    ) {
      if (date > newToDate) {
        setStartDate();
        return intl.formatMessage(sharedMessages.endMustFollowStart);
      }

      setStartDate(date);
      const apiStartDate = moment(date).startOf('day');
      manageStartDate(apiStartDate, newToDate);
    }
  };

  //This date comes from patternfly component. This manages the 2nd date picker
  const onToChange = (_event, date) => {
    if (
      (!containsSpecialChars(date) && date.length > DEFAULT_DATE_LENGTH) ||
      date.length === 0
    ) {
      if (startDate > moment(date)) {
        return intl.formatMessage(sharedMessages.startMustPrecedeEnd);
      } else if (moment(date) > todaysDate) {
        return intl.formatMessage(sharedMessages.endMustFollowStart);
      } else {
        setEndDate(date);
        const apiEndDate = moment(date).endOf('day');
        manageEndDate(moment(startDate), apiEndDate);
      }
    }
  };

  return [
    filter,
    chip,
    lastSeenValue,
    setValue,
    onFromChange,
    onToChange,
    endDate,
    startDate,
    setStartDate,
    setEndDate,
  ];
};

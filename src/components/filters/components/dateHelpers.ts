import type { IntlShape } from 'react-intl';
import { englishIntl } from '../../../i18n/englishIntl';
import { sharedMessages } from '../../../i18n/sharedMessages';
import moment from 'moment';

export const UNIX_EPOCH = moment(0);

export const isValidISODateStr = (dateStr: string) => {
  // Date ISO string with or without time
  const isoRegex = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?)?$/;
  return isoRegex.test(dateStr);
};
export const endDateValidator =
  (minDate: string, intl: IntlShape = englishIntl) =>
  (date: string) => {
    const todaysDate = moment().endOf('day');
    const newMinDate = isValidISODateStr(minDate)
      ? moment(minDate).startOf('day')
      : moment('');
    const dateToValidate = moment(date);

    if (dateToValidate < UNIX_EPOCH) {
      return intl.formatMessage(sharedMessages.dateTooEarly);
    } else if (newMinDate.isValid() && dateToValidate < newMinDate) {
      return intl.formatMessage(sharedMessages.endBeforeStart);
    } else if (dateToValidate > todaysDate) {
      return intl.formatMessage(sharedMessages.dateInFuture);
    } else {
      return '';
    }
  };

export const startDateValidator =
  (maxDate: string, intl: IntlShape = englishIntl) =>
  (date: string) => {
    const todaysDate = moment().startOf('day');
    const newMaxDate = isValidISODateStr(maxDate)
      ? moment(maxDate).startOf('day')
      : moment('');
    const dateToValidate = moment(date);

    if (dateToValidate < UNIX_EPOCH) {
      return intl.formatMessage(sharedMessages.dateTooEarly);
    } else if (newMaxDate.isValid() && dateToValidate > newMaxDate) {
      return intl.formatMessage(sharedMessages.startAfterEnd);
    } else if (dateToValidate > todaysDate) {
      return intl.formatMessage(sharedMessages.dateInFuture);
    } else {
      return '';
    }
  };

export const isValidDateRange = (start: string, end: string) => {
  const startMoment = moment(start).startOf('day');
  const endMoment = moment(end).endOf('day');

  if (!isValidISODateStr(start) || !isValidISODateStr(end)) {
    return false;
  }
  if (!startMoment.isValid() || !endMoment.isValid()) {
    return false;
  }
  if (startMoment > endMoment) {
    return false;
  }

  return true;
};

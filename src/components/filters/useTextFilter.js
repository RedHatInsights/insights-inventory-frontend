import { useIntl } from 'react-intl';
import { sharedMessages } from '../../i18n/sharedMessages';
import { useState } from 'react';
import { TEXTUAL_CHIP } from '../../Utilities/index';

export const textFilterState = { textFilter: '' };
export const TEXT_FILTER = 'TEXT_FILTER';
export const textFilterReducer = (_state, { type, payload }) => ({
  ...(type === TEXT_FILTER && {
    textFilter: payload,
  }),
});

export const useTextFilter = ([state, dispatch] = [textFilterState]) => {
  const intl = useIntl();
  const [stateValue, setStateValue] = useState('');
  const value = dispatch ? state.textFilter : stateValue;
  const setValue = dispatch
    ? (newValue) => dispatch({ type: TEXT_FILTER, payload: newValue })
    : setStateValue;

  const filter = {
    label: intl.formatMessage(sharedMessages.name),
    value: 'name-filter',
    default: true,
    type: 'text',
    filterValues: {
      placeholder: intl.formatMessage(sharedMessages.nameFilterPlaceholder),
      value,
      onChange: (_e, value) => setValue(value),
    },
  };
  const chip =
    value?.trim().length > 0
      ? [
          {
            category: intl.formatMessage(sharedMessages.displayName),
            type: TEXTUAL_CHIP,
            chips: [{ name: value }],
          },
        ]
      : [];
  return [filter, chip, value, setValue];
};

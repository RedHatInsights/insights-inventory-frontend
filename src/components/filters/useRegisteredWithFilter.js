import { formatOptionLabel } from './formatOptionLabel';
import { useIntl } from 'react-intl';
import { sharedMessages } from '../../i18n/sharedMessages';
import { useState } from 'react';
import { REGISTERED_CHIP, registered } from '../../Utilities/constants';

export const dataCollectorLabels = new Map([
  ['puptoo', sharedMessages.dataCollectorOption1],
  ['rhsm-conduit', sharedMessages.dataCollectorOption2],
  ['satellite', sharedMessages.dataCollectorOption3],
  ['discovery', sharedMessages.dataCollectorOption4],
  ['!puptoo', sharedMessages.dataCollectorOption5],
]);

export const registeredWithFilterState = { registeredWithFilter: [] };
export const REGISTERED_WITH_FILTER = 'REGISTERED_WITH_FILTER';
export const registeredWithFilterReducer = (_state, { type, payload }) => ({
  ...(type === REGISTERED_WITH_FILTER && {
    registeredWithFilter: payload,
  }),
});

export const useRegisteredWithFilter = (
  [state, dispatch] = [registeredWithFilterState],
) => {
  const intl = useIntl();
  let [registeredWithStateValue, setStateValue] = useState([]);
  const registeredWithValue = dispatch
    ? state.registeredWithFilter
    : registeredWithStateValue;
  const setValue = dispatch
    ? (newValue) =>
        dispatch({ type: REGISTERED_WITH_FILTER, payload: newValue })
    : setStateValue;

  const filter = {
    label: intl.formatMessage(sharedMessages.dataCollector),
    value: 'data-collector-registered-with',
    type: 'checkbox',
    filterValues: {
      value: registeredWithValue,
      onChange: (_e, value) => setValue(value),
      items: registered.map((option) => ({
        ...option,
        label: formatOptionLabel(
          dataCollectorLabels,
          intl,
          option.value,
          option.label,
        ),
      })),
    },
  };
  const chip =
    registeredWithValue?.length > 0
      ? [
          {
            category: intl.formatMessage(sharedMessages.dataCollector),
            type: REGISTERED_CHIP,
            chips: registered
              .filter(({ value }) => registeredWithValue.includes(value))
              .map(({ label, value, ...props }) => ({
                name: formatOptionLabel(
                  dataCollectorLabels,
                  intl,
                  value,
                  label,
                ),
                value,
                ...props,
              })),
          },
        ]
      : [];
  return [filter, chip, registeredWithValue, setValue];
};

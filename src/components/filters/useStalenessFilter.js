import { useState } from 'react';
import { useIntl } from 'react-intl';
import { STALE_CHIP } from '../../Utilities/constants';
import { STALENESS_OPTIONS } from '../../Utilities/staleness';

export const stalenessFilterState = { stalenessFilter: [] };
export const STALENESS_FILTER = 'STALENESS_FILTER';
export const stalenessFilterReducer = (_state, { type, payload }) => ({
  ...(type === STALENESS_FILTER && {
    stalenessFilter: payload,
  }),
});

export const useStalenessFilter = (
  [state, dispatch] = [stalenessFilterState],
) => {
  const intl = useIntl();
  let [stalenessStateValue, setStateValue] = useState([]);
  const statusLabel = intl.formatMessage({
    id: 'inventory.filters.status.label',
    defaultMessage: 'Status',
  });
  const staleness = STALENESS_OPTIONS.map(({ label, value }) => ({
    label: intl.formatMessage(label),
    value,
  }));
  const stalenessValue = dispatch ? state.stalenessFilter : stalenessStateValue;
  const setValue = dispatch
    ? (newValue) => dispatch({ type: STALENESS_FILTER, payload: newValue })
    : setStateValue;

  const filter = {
    label: statusLabel,
    value: 'stale-status',
    type: 'checkbox',
    filterValues: {
      value: stalenessValue,
      onChange: (_e, value) => setValue(value),
      items: staleness,
    },
  };
  const chip =
    stalenessValue?.length > 0
      ? [
          {
            category: statusLabel,
            type: STALE_CHIP,
            chips: staleness
              .filter(({ value }) => stalenessValue.includes(value))
              .map(({ label, ...props }) => ({ name: label, ...props })),
          },
        ]
      : [];
  return [filter, chip, stalenessValue, setValue];
};

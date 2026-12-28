import { formatOptionLabel } from './formatOptionLabel';
import { useIntl } from 'react-intl';
import { sharedMessages } from '../../i18n/sharedMessages';
import { useState } from 'react';
import { WORKLOAD_FILTER_KEY, workloadOptions } from '../../Utilities/index';
import useFeatureFlag from '../../Utilities/useFeatureFlag';

const workloadLabels = new Map([
  ['ansible', sharedMessages.workloadOption1],
  ['crowdstrike', sharedMessages.workloadOption2],
  ['ibm_db2', sharedMessages.workloadOption3],
  ['intersystems', sharedMessages.workloadOption4],
  ['mssql', sharedMessages.workloadOption5],
  ['oracle_db', sharedMessages.workloadOption6],
  ['rhel_ai', sharedMessages.workloadOption7],
  ['sap', sharedMessages.workloadOption8],
  ['satellite', sharedMessages.workloadOption9],
]);

export const workloadFilterState = { workloadFilter: [] };
export const WORKLOAD_FILTER = 'WORKLOAD_FILTER';
export const workloadFilterReducer = (_state, { type, payload }) => ({
  ...(type === WORKLOAD_FILTER && {
    workloadFilter: payload,
  }),
});

export const useWorkloadFilter = (
  [state, dispatch] = [workloadFilterState],
) => {
  const intl = useIntl();
  let [workloadStateValue, setStateValue] = useState([]);
  const isSatelliteWorkloadEnabled = useFeatureFlag(
    'hbi.ui.workload_filter_satellite',
  );

  const workloadValue = dispatch ? state.workloadFilter : workloadStateValue;

  const setValue = dispatch
    ? (newValue) => dispatch({ type: WORKLOAD_FILTER, payload: newValue })
    : setStateValue;

  const activeOptions = isSatelliteWorkloadEnabled
    ? workloadOptions
    : workloadOptions.filter(({ value }) => value !== 'satellite');

  const filter = {
    label: intl.formatMessage(sharedMessages.workload),
    value: 'workloads',
    type: 'checkbox',
    filterValues: {
      value: workloadValue,
      onChange: (_e, value) => setValue(value),
      items: activeOptions.map((option) => ({
        ...option,
        label: formatOptionLabel(
          workloadLabels,
          intl,
          option.value,
          option.label,
        ),
      })),
      placeholder: intl.formatMessage(sharedMessages.workloadPlaceholder),
    },
  };

  const chip =
    workloadValue?.length > 0
      ? [
          {
            category: intl.formatMessage(sharedMessages.workload),
            type: WORKLOAD_FILTER_KEY,
            chips: activeOptions
              .filter(({ value }) => workloadValue.includes(value))
              .map(({ label, value }) => ({
                name: formatOptionLabel(workloadLabels, intl, value, label),
                value,
              })),
          },
        ]
      : [];

  return [filter, chip, workloadValue, setValue];
};

import React from 'react';
import { useIntl } from 'react-intl';
import type { SystemProfileWorkloads } from '@redhat-cloud-services/host-inventory-client';
import LabelWithOverflow from '../../LabelWithOverflow';
import { WORKLOAD_FILTER_OPTIONS } from '../../../utils/workloadsFilter';

interface WorkloadProps {
  value: SystemProfileWorkloads | undefined;
}

const WORKLOAD_OPTIONS_BY_VALUE = Object.fromEntries(
  WORKLOAD_FILTER_OPTIONS.map((option) => [option.value, option]),
);

const Workload = ({ value }: WorkloadProps) => {
  const intl = useIntl();
  const labels =
    value === undefined
      ? []
      : (Object.keys(value) as Array<keyof SystemProfileWorkloads>)
          .filter((key) => value[key] != null)
          .map((key) => {
            const option = WORKLOAD_OPTIONS_BY_VALUE[key];
            return option?.message
              ? intl.formatMessage(option.message)
              : option?.label;
          })
          .filter((label): label is string => label != null)
          .sort();

  const notAvailableReason =
    value === undefined
      ? intl.formatMessage({
          id: 'inventory.systems.cells.workload.not-available',
          defaultMessage: 'Workload data is not available for this system',
        })
      : intl.formatMessage({
          id: 'inventory.systems.cells.workload.empty',
          defaultMessage: 'No workloads are present for this system',
        });

  return (
    <LabelWithOverflow
      items={labels}
      notAvailableReason={notAvailableReason}
      aria-label={intl.formatMessage({
        id: 'inventory.systems.cells.workload.aria-label',
        defaultMessage: 'Workloads',
      })}
    />
  );
};

export default Workload;

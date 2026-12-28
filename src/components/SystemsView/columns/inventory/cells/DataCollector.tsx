import React from 'react';
import { useIntl } from 'react-intl';
import { dataCollectorLabels } from '../../../../filters/useRegisteredWithFilter';
import LabelWithOverflow from '../../LabelWithOverflow';
import {
  registered,
  REPORTER_RHSM_CONDUIT,
  REPORTER_RHSM_PROFILE_BRIDGE,
} from '../../../../../Utilities/constants';

type PerReporterStaleness =
  | {
      [reporter: string]: unknown;
    }
  | undefined
  | null;

interface DataCollectorProps {
  value: PerReporterStaleness;
}

const REPORTER_LABELS: Record<string, string> = registered
  .filter((reporter) => !reporter.value.startsWith('!'))
  .reduce<Record<string, string>>((labels, reporter) => {
    labels[reporter.value] = reporter.label;
    return labels;
  }, {});

REPORTER_LABELS[REPORTER_RHSM_PROFILE_BRIDGE] =
  REPORTER_LABELS[REPORTER_RHSM_CONDUIT];

const DataCollector = ({ value }: DataCollectorProps) => {
  const intl = useIntl();
  const collectors = Array.from(
    new Set(
      Object.keys(value ?? {}).map((reporter) => {
        const key =
          reporter === REPORTER_RHSM_PROFILE_BRIDGE
            ? REPORTER_RHSM_CONDUIT
            : reporter;
        const message = dataCollectorLabels.get(key);
        return message
          ? intl.formatMessage(message)
          : (REPORTER_LABELS[reporter] ?? reporter);
      }),
    ),
  );

  return (
    <LabelWithOverflow
      items={collectors}
      notAvailableReason={intl.formatMessage({
        id: 'inventory.systems.cells.data-collector.not-available',
        defaultMessage:
          'Data collector information is not available for this system',
      })}
      aria-label={intl.formatMessage({
        id: 'inventory.systems.cells.data-collector.aria-label',
        defaultMessage: 'Data collectors',
      })}
    />
  );
};

export default DataCollector;

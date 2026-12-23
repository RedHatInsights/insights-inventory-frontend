import React, { useMemo, useState } from 'react';
import { defineMessages, useIntl, type MessageDescriptor } from 'react-intl';
import {
  Content,
  ContentVariants,
  DescriptionList,
  DescriptionListDescription,
  DescriptionListGroup,
  DescriptionListTerm,
  Stack,
  StackItem,
} from '@patternfly/react-core';
import {
  SortByDirection,
  breakWord,
  cellWidth,
  nowrap,
  sortable,
} from '@patternfly/react-table';
import type { ICell } from '@patternfly/react-table';
import { DateFormat } from '@redhat-cloud-services/frontend-components/DateFormat';
import type {
  HostOut,
  SystemProfileAnsible,
  SystemProfileContainer,
  SystemProfileWorkloadsSatellite,
} from '@redhat-cloud-services/host-inventory-client';
import UntypedInfoTable from '../InfoTable';
import { generalInfoMessages } from '../messages';

interface InfoTableProps {
  cells: ICell[];
  rows: React.ReactNode[][];
  filters?: Array<{ index?: number; type?: string }>;
  onSort?: (
    event: React.MouseEvent,
    index: number,
    direction: SortByDirection,
  ) => void;
}

/** `InfoTable` is untyped JS */
const InfoTable = UntypedInfoTable as unknown as (
  props: InfoTableProps,
) => React.JSX.Element;

const messages = defineMessages({
  value: {
    id: 'inventory.system-details.workloads.value-label',
    defaultMessage: 'value',
  },
  lastSeen: {
    id: 'inventory.system-details.workloads.last-seen',
    defaultMessage: 'Last seen',
  },
  type: {
    id: 'inventory.system-details.workloads.type',
    defaultMessage: 'Type',
  },
  rpmVersions: {
    id: 'inventory.system-details.workloads.rpm-versions',
    defaultMessage: 'RPM package versions',
  },
  controllerRpm: {
    id: 'inventory.system-details.workloads.controller-rpm',
    defaultMessage: 'Controller RPM',
  },
  hubRpm: {
    id: 'inventory.system-details.workloads.hub-rpm',
    defaultMessage: 'Hub RPM',
  },
  receptorRpm: {
    id: 'inventory.system-details.workloads.receptor-rpm',
    defaultMessage: 'Receptor RPM',
  },
  runnerRpm: {
    id: 'inventory.system-details.workloads.runner-rpm',
    defaultMessage: 'Runner RPM',
  },
  catalogWorkerRpm: {
    id: 'inventory.system-details.workloads.catalog-worker-rpm',
    defaultMessage: 'Catalog worker RPM',
  },
  ssoRpm: {
    id: 'inventory.system-details.workloads.sso-rpm',
    defaultMessage: 'SSO RPM',
  },
  edaControllerRpm: {
    id: 'inventory.system-details.workloads.eda-controller-rpm',
    defaultMessage: 'EDA controller RPM',
  },
  gatewayRpm: {
    id: 'inventory.system-details.workloads.gateway-rpm',
    defaultMessage: 'Gateway RPM',
  },
  satelliteRpm: {
    id: 'inventory.system-details.workloads.satellite-rpm',
    defaultMessage: 'Satellite RPM',
  },
  foremanctlRpm: {
    id: 'inventory.system-details.workloads.foremanctl-rpm',
    defaultMessage: 'foremanctl RPM',
  },
  name: {
    id: 'inventory.system-details.workloads.container-name',
    defaultMessage: 'Name',
  },
  image: {
    id: 'inventory.system-details.workloads.container-image',
    defaultMessage: 'Image',
  },
  state: {
    id: 'inventory.system-details.workloads.container-state',
    defaultMessage: 'State',
  },
  running: {
    id: 'inventory.system-details.workloads.container-running',
    defaultMessage: 'Running',
  },
  ansibleContainers: {
    id: 'inventory.system-details.workloads.ansible-containers',
    defaultMessage: 'Containerized Ansible workloads',
  },
  satelliteContainers: {
    id: 'inventory.system-details.workloads.satellite-containers',
    defaultMessage: 'Containerized Satellite workloads',
  },
});

const NOT_AVAILABLE = '--';

interface RpmField {
  label: string;
  value?: string;
}

export type WorkloadsEntity = Pick<HostOut, 'per_reporter_staleness'>;

const ansibleRpmFields = (
  ansible: SystemProfileAnsible | undefined,
  format: (message: MessageDescriptor) => string,
): RpmField[] => [
  { label: format(messages.controllerRpm), value: ansible?.controller_version },
  { label: format(messages.hubRpm), value: ansible?.hub_version },
  { label: format(messages.receptorRpm), value: ansible?.receptor_version },
  { label: format(messages.runnerRpm), value: ansible?.runner_version },
  {
    label: format(messages.catalogWorkerRpm),
    value: ansible?.catalog_worker_version,
  },
  { label: format(messages.ssoRpm), value: ansible?.sso_version },
  {
    label: format(messages.edaControllerRpm),
    value: ansible?.eda_controller_version,
  },
  { label: format(messages.gatewayRpm), value: ansible?.gateway_version },
];

const satelliteRpmFields = (
  satellite: SystemProfileWorkloadsSatellite | undefined,
  format: (message: MessageDescriptor) => string,
): RpmField[] => [
  { label: format(messages.satelliteRpm), value: satellite?.version },
  {
    label: format(messages.foremanctlRpm),
    value: satellite?.foremanctl_version,
  },
];

const capitalize = (value?: string) =>
  value ? value.charAt(0).toUpperCase() + value.slice(1) : undefined;

/** Most recent check-in across all reporters, as shown in System status. */
const getLastCheckIn = (entity?: WorkloadsEntity): string | undefined =>
  Object.values(entity?.per_reporter_staleness ?? {})
    .map((reporter) => reporter.last_check_in)
    .filter((checkIn): checkIn is string => Boolean(checkIn))
    .sort()
    .reverse()[0];

const DescriptionRow = ({
  label,
  valueLabel,
  children,
}: {
  label: string;
  valueLabel: string;
  children: React.ReactNode;
}) => (
  <DescriptionListGroup>
    <DescriptionListTerm>{label}</DescriptionListTerm>
    <DescriptionListDescription aria-label={`${label} ${valueLabel}`}>
      {children}
    </DescriptionListDescription>
  </DescriptionListGroup>
);

const SummarySection = ({
  items,
  valueLabel,
}: {
  items: Array<{ label: string; value: React.ReactNode }>;
  valueLabel: string;
}) => (
  <StackItem>
    <DescriptionList columnModifier={{ default: '2Col' }}>
      {items.map(({ label, value }) => (
        <DescriptionRow key={label} label={label} valueLabel={valueLabel}>
          {value}
        </DescriptionRow>
      ))}
    </DescriptionList>
  </StackItem>
);

const lastSeenValue = (
  entity: WorkloadsEntity | undefined,
  notAvailable: string,
): React.ReactNode => {
  const lastCheckIn = getLastCheckIn(entity);
  return lastCheckIn ? (
    <DateFormat date={lastCheckIn} type="exact" />
  ) : (
    notAvailable
  );
};

const RpmVersionsSection = ({
  fields,
  title,
  valueLabel,
}: {
  fields: RpmField[];
  title: string;
  valueLabel: string;
}) => {
  if (!fields.some(({ value }) => value)) {
    return null;
  }

  return (
    <StackItem>
      <Content component={ContentVariants.h3}>{title}</Content>
      <DescriptionList columnModifier={{ default: '2Col' }}>
        {fields.map(({ label, value }) => (
          <DescriptionRow key={label} label={label} valueLabel={valueLabel}>
            {value || NOT_AVAILABLE}
          </DescriptionRow>
        ))}
      </DescriptionList>
    </StackItem>
  );
};

const containerFilters = [{ type: 'text' }];

const ContainersSection = ({
  title,
  containers = [],
  cells,
  runningLabel,
}: {
  title: string;
  containers?: SystemProfileContainer[];
  cells: ICell[];
  runningLabel: string;
}) => {
  const [sortBy, setSortBy] = useState({
    index: 0,
    direction: SortByDirection.asc,
  });

  const rows = useMemo(() => {
    const sorted = containers
      .map(({ name, image, state }) => [
        name || NOT_AVAILABLE,
        image || NOT_AVAILABLE,
        state?.toLowerCase() === 'running'
          ? runningLabel
          : capitalize(state) || NOT_AVAILABLE,
      ])
      .sort((a, b) =>
        a[sortBy.index].localeCompare(b[sortBy.index], undefined, {
          sensitivity: 'base',
        }),
      );

    return sortBy.direction === SortByDirection.asc ? sorted : sorted.reverse();
  }, [containers, runningLabel, sortBy]);

  if (containers.length === 0) {
    return null;
  }

  return (
    <StackItem>
      <Content component={ContentVariants.h3}>{title}</Content>
      <InfoTable
        cells={cells}
        rows={rows}
        filters={containerFilters}
        onSort={(_event, index, direction) => setSortBy({ index, direction })}
      />
    </StackItem>
  );
};

const useContainerCells = (format: (message: MessageDescriptor) => string) => [
  { title: format(messages.name), transforms: [sortable] },
  {
    title: format(messages.image),
    transforms: [sortable],
    cellTransforms: [breakWord],
  },
  {
    title: format(messages.state),
    transforms: [sortable, cellWidth(15), nowrap],
  },
];

export interface AnsibleWorkloadsContentProps {
  ansible?: SystemProfileAnsible;
  entity?: WorkloadsEntity;
}

export const AnsibleWorkloadsContent = ({
  ansible,
  entity,
}: AnsibleWorkloadsContentProps) => {
  const intl = useIntl();
  const format = (message: MessageDescriptor) => intl.formatMessage(message);
  const cells = useContainerCells(format);
  const valueLabel = format(messages.value);

  return (
    <Stack hasGutter>
      <SummarySection
        valueLabel={valueLabel}
        items={[
          {
            label: format(messages.lastSeen),
            value: lastSeenValue(
              entity,
              format(generalInfoMessages.notAvailable),
            ),
          },
        ]}
      />
      <RpmVersionsSection
        fields={ansibleRpmFields(ansible, format)}
        title={format(messages.rpmVersions)}
        valueLabel={valueLabel}
      />
      <ContainersSection
        title={format(messages.ansibleContainers)}
        containers={ansible?.containers}
        cells={cells}
        runningLabel={format(messages.running)}
      />
    </Stack>
  );
};

export interface SatelliteWorkloadsContentProps {
  satellite?: SystemProfileWorkloadsSatellite;
  entity?: WorkloadsEntity;
}

export const SatelliteWorkloadsContent = ({
  satellite,
  entity,
}: SatelliteWorkloadsContentProps) => {
  const intl = useIntl();
  const format = (message: MessageDescriptor) => intl.formatMessage(message);
  const cells = useContainerCells(format);
  const valueLabel = format(messages.value);

  return (
    <Stack hasGutter>
      <SummarySection
        valueLabel={valueLabel}
        items={[
          {
            label: format(messages.type),
            value: capitalize(satellite?.type) || NOT_AVAILABLE,
          },
          {
            label: format(messages.lastSeen),
            value: lastSeenValue(
              entity,
              format(generalInfoMessages.notAvailable),
            ),
          },
        ]}
      />
      <RpmVersionsSection
        fields={satelliteRpmFields(satellite, format)}
        title={format(messages.rpmVersions)}
        valueLabel={valueLabel}
      />
      <ContainersSection
        title={format(messages.satelliteContainers)}
        containers={satellite?.containers}
        cells={cells}
        runningLabel={format(messages.running)}
      />
    </Stack>
  );
};

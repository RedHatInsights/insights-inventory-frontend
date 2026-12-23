import React from 'react';
import {
  CheckCircleIcon,
  OutlinedArrowAltCircleDownIcon,
  OutlinedArrowAltCircleUpIcon,
  OutlinedQuestionCircleIcon,
  TimesIcon,
} from '@patternfly/react-icons';
import { sortable } from '@patternfly/react-table';
import { Tooltip } from '@patternfly/react-core';
import { defineMessages } from 'react-intl';

const messages = defineMessages({
  serviceRunning: {
    id: 'inventory.system-details.mapper.service-running',
    defaultMessage: 'Service is running',
  },
  serviceStopped: {
    id: 'inventory.system-details.mapper.service-stopped',
    defaultMessage: 'Service has stopped',
  },
  sourceEnabled: {
    id: 'inventory.system-details.mapper.source-enabled',
    defaultMessage: 'Source enabled',
  },
  sourceDisabled: {
    id: 'inventory.system-details.mapper.source-disabled',
    defaultMessage: 'Source disabled',
  },
  unknownServiceStatus: {
    id: 'inventory.system-details.mapper.unknown-service-status',
    defaultMessage: 'Unknown service status',
  },
  device: {
    id: 'inventory.system-details.mapper.device',
    defaultMessage: 'Device',
  },
  label: {
    id: 'inventory.system-details.mapper.label',
    defaultMessage: 'Label',
  },
  mountPoint: {
    id: 'inventory.system-details.mapper.mount-point',
    defaultMessage: 'Mount point',
  },
  type: {
    id: 'inventory.system-details.mapper.type',
    defaultMessage: 'Type',
  },
  name: {
    id: 'inventory.system-details.mapper.name',
    defaultMessage: 'Name',
  },
  status: {
    id: 'inventory.system-details.mapper.status',
    defaultMessage: 'Status',
  },
  macAddress: {
    id: 'inventory.system-details.mapper.mac-address',
    defaultMessage: 'MAC address',
  },
  mtu: {
    id: 'inventory.system-details.mapper.mtu',
    defaultMessage: 'MTU',
  },
  state: {
    id: 'inventory.system-details.mapper.state',
    defaultMessage: 'State',
  },
  enabled: {
    id: 'inventory.system-details.mapper.enabled',
    defaultMessage: 'Enabled',
  },
  gpgCheck: {
    id: 'inventory.system-details.mapper.gpg-check',
    defaultMessage: 'GPG check',
  },
  isEnabled: {
    id: 'inventory.system-details.mapper.is-enabled',
    defaultMessage: 'Is enabled',
  },
  notEnabled: {
    id: 'inventory.system-details.mapper.not-enabled',
    defaultMessage: 'Not enabled',
  },
  value: {
    id: 'inventory.system-details.mapper.value',
    defaultMessage: 'Value',
  },
});

const formatMessage = (intl, message) =>
  intl?.formatMessage ? intl.formatMessage(message) : message.defaultMessage;

const createStatusHelper = (intl) => ({
  UP: (
    <Tooltip content={formatMessage(intl, messages.serviceRunning)}>
      <OutlinedArrowAltCircleUpIcon className="ins-c-inventory__detail--up" />
    </Tooltip>
  ),
  DOWN: (
    <Tooltip content={formatMessage(intl, messages.serviceStopped)}>
      <OutlinedArrowAltCircleDownIcon className="ins-c-inventory__detail--down" />
    </Tooltip>
  ),
});

const createEnabledHelper = (intl) => ({
  true: (
    <Tooltip content={formatMessage(intl, messages.sourceEnabled)}>
      <CheckCircleIcon className="ins-c-inventory__detail--enabled" />
    </Tooltip>
  ),
  false: (
    <Tooltip content={formatMessage(intl, messages.sourceDisabled)}>
      <TimesIcon className="ins-c-inventory__detail--disabled" />
    </Tooltip>
  ),
});

export const statusHelper = createStatusHelper();
export const enabledHelper = createEnabledHelper();

export const diskMapper = (devices = [], intl) => ({
  cells: [
    {
      title: formatMessage(intl, messages.device),
      transforms: [sortable],
    },
    {
      title: formatMessage(intl, messages.label),
      transforms: [sortable],
    },
    {
      title: formatMessage(intl, messages.mountPoint),
      transforms: [sortable],
    },
    {
      title: formatMessage(intl, messages.type),
      transforms: [sortable],
    },
  ],
  rows: devices.map(({ device, label, mountpoint, options, mounttype }) => {
    const calculatedOptions = (options && options.options) || options;
    return {
      isOpen: false,
      child: (
        <div>
          {calculatedOptions &&
            Object.entries(calculatedOptions.value || calculatedOptions)
              .map(([oneKey, option]) => `${oneKey}=${option.value || option}`)
              .join(',  ')}
        </div>
      ),
      cells: [
        (device && device.value) || device,
        label,
        (mountpoint && mountpoint.value) || mountpoint,
        (mounttype && mounttype.value) || mounttype,
      ],
    };
  }),
  expandable: true,
});

export const productsMapper = (products = [], intl) => {
  const localizedStatusHelper = createStatusHelper(intl);
  return {
    cells: [
      {
        title: formatMessage(intl, messages.name),
        transforms: [sortable],
      },
      formatMessage(intl, messages.status),
    ],
    rows: products.map((product) => [
      product.name,
      {
        title: localizedStatusHelper[product.status] || (
          <Tooltip content={formatMessage(intl, messages.unknownServiceStatus)}>
            <OutlinedQuestionCircleIcon className="ins-c-inventory__detail--unknown" />
          </Tooltip>
        ),
      },
    ]),
  };
};

export const interfaceMapper = (data = [], intl) => {
  const localizedStatusHelper = createStatusHelper(intl);
  return {
    cells: [
      {
        title: formatMessage(intl, messages.macAddress),
        transforms: [sortable],
      },
      {
        title: formatMessage(intl, messages.mtu),
        transforms: [sortable],
      },
      {
        title: formatMessage(intl, messages.name),
        transforms: [sortable],
      },
      formatMessage(intl, messages.state),
      {
        title: formatMessage(intl, messages.type),
        transforms: [sortable],
      },
    ],
    rows: data.map((item) => [
      item.mac_address,
      item.mtu,
      item.name,
      {
        title: localizedStatusHelper[item.state] || (
          <Tooltip content={formatMessage(intl, messages.unknownServiceStatus)}>
            <OutlinedQuestionCircleIcon className="ins-c-inventory__detail--unknown" />
          </Tooltip>
        ),
      },
      item.type,
    ]),
  };
};

export const repositoriesMapper = (
  { enabled, disabled } = { enabled: [], disabled: [] },
  intl,
) => {
  const localizedEnabledHelper = createEnabledHelper(intl);
  return {
    cells: [
      {
        title: formatMessage(intl, messages.name),
        transforms: [sortable],
      },
      {
        title: formatMessage(intl, messages.enabled),
        transforms: [sortable],
      },
      {
        title: formatMessage(intl, messages.gpgCheck),
        transforms: [sortable],
      },
    ],
    rows: [...enabled, ...disabled].map((repository) => [
      {
        title: repository.name,
        sortValue: repository.name,
      },
      {
        title: localizedEnabledHelper[Boolean(repository.enabled)],
        sortValue: `${repository.enabled}`,
      },
      {
        title: localizedEnabledHelper[Boolean(repository.gpgcheck)],
        sortValue: `${repository.gpgcheck}`,
      },
    ]),
    filters: [
      { type: 'text' },
      {
        type: 'checkbox',
        options: [
          { label: formatMessage(intl, messages.isEnabled), value: 'true' },
          { label: formatMessage(intl, messages.notEnabled), value: 'false' },
        ],
      },
      {
        type: 'checkbox',
        options: [
          { label: formatMessage(intl, messages.isEnabled), value: 'true' },
          { label: formatMessage(intl, messages.notEnabled), value: 'false' },
        ],
      },
    ],
  };
};

export const generalMapper = (data = [], title = '') => ({
  cells: [{ title, transforms: [sortable] }],
  rows: data.map((item) => [item]),
  filters: [{ type: 'text' }],
});

export const workloadsDataMapper = ({
  data = [],
  fieldKeys = [],
  columnTitles,
  intl,
} = {}) => {
  const toTitleCase = (str) =>
    str
      .replace(/_/g, ' ')
      .replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.slice(1));

  const isSingleColumn = fieldKeys.length === 0;

  const getCells = () => {
    if (
      columnTitles !== undefined &&
      columnTitles.length === fieldKeys.length
    ) {
      return columnTitles.map((title) => ({ title }));
    }

    if (isSingleColumn) {
      return [{ title: formatMessage(intl, messages.value) }];
    }

    return fieldKeys.map((key) => ({ title: toTitleCase(key) }));
  };

  const formatValue = (value) => {
    if (Array.isArray(value)) return value.join(', ');
    if (value === undefined || value === null) return '';
    return value;
  };

  const getRows = () => {
    if (isSingleColumn) {
      return data.map((item) => [item.version]);
    }
    return data.map((item) => fieldKeys.map((key) => formatValue(item[key])));
  };

  return {
    cells: getCells(),
    rows: getRows(),
    filters: [{ type: 'text' }],
  };
};

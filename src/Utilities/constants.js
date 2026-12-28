import { FormattedMessage } from 'react-intl';
import { sharedMessages } from '../i18n/sharedMessages';
import React from 'react';
import { Content } from '@patternfly/react-core';

export const TEXT_FILTER = 'hostname_or_id';
export const TEXTUAL_CHIP = 'textual';
export const TAG_CHIP = 'tags';
export const STALE_CHIP = 'staleness';
export const REGISTERED_CHIP = 'registered_with';
export const OS_CHIP = 'operating_system';
export const UPDATE_METHOD_KEY = 'system_update_method';
export const SYSTEM_TYPE_KEY = 'system_type';
export const WORKLOAD_FILTER_KEY = 'workloads';
export const LAST_SEEN_CHIP = 'last_seen';
export const HOST_GROUP_CHIP = 'group_name'; // use the same naming as for the back end parameter
//REPORTERS
export const REPORTER_PUPTOO = 'puptoo';
export const REPORTER_RHSM_CONDUIT = 'rhsm-conduit';
export const REPORTER_RHSM_PROFILE_BRIDGE = 'rhsm-system-profile-bridge';
//APP NAMES
export const APP_NAME_VULNERABILITY = 'vulnerabilities';
export const APP_NAME_ADVISOR = 'advisor';
export const APP_NAME_PATCH = 'patch';
// HOST_TYPE
const TYPE_CONVENTIONAL = '=conventional';
const TYPE_EDGE = '=edge';
const TYPE_BOOTC = '=bootc';

export const INVENTORY_TOTAL_FETCH_URL_SERVER = '/api/inventory/v1/hosts';
export const INVENTORY_TOTAL_FETCH_CONVENTIONAL_PARAMS = '?page=1&per_page=1';
export const INVENTORY_PACKAGE_BASED_SYSTEMS = `?${SYSTEM_TYPE_KEY}${TYPE_CONVENTIONAL}`;
export const INVENTORY_FETCH_BOOTC = `?${SYSTEM_TYPE_KEY}${TYPE_BOOTC}`;
export const INVENTORY_FETCH_EDGE = `?${SYSTEM_TYPE_KEY}${TYPE_EDGE}`;

function subtractDate(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
}

export const staleness = [
  { label: sharedMessages.fresh.defaultMessage, value: 'fresh' },
  { label: sharedMessages.stale.defaultMessage, value: 'stale' },
  { label: sharedMessages.staleWarning.defaultMessage, value: 'stale_warning' },
];

const currentDate = new Date().toISOString();
export const lastSeenFilterItems = [
  {
    value: 'last24',
    label: sharedMessages.lastSeenOption1.defaultMessage,
  },
  {
    value: '24more',
    label: sharedMessages.lastSeenOption2.defaultMessage,
  },
  {
    value: '7more',
    label: sharedMessages.lastSeenOption3.defaultMessage,
  },
  {
    value: '15more',
    label: sharedMessages.lastSeenOption4.defaultMessage,
  },
  {
    value: '30more',
    label: sharedMessages.lastSeenOption5.defaultMessage,
  },
  {
    value: 'custom',
    label: sharedMessages.lastSeenOption6.defaultMessage,
  },
];
export const lastSeenDefaults = {
  last24: {
    lastCheckInStart: subtractDate(1),
    lastCheckInEnd: currentDate,
  },
  '24more': {
    lastCheckInEnd: subtractDate(1),
  },
  '7more': {
    lastCheckInEnd: subtractDate(7),
  },
  '15more': {
    lastCheckInEnd: subtractDate(15),
  },
  '30more': {
    lastCheckInEnd: subtractDate(30),
  },
  custom: {},
};
export const registered = [
  {
    label: sharedMessages.dataCollectorOption1.defaultMessage,
    value: 'puptoo',
    idName: 'Insights Client ID',
    idValue: 'insights_id',
  },
  {
    label: sharedMessages.dataCollectorOption2.defaultMessage,
    value: 'rhsm-conduit',
    idName: 'Subscription Manager ID',
    idValue: 'subscription_manager_id',
  },
  {
    label: sharedMessages.dataCollectorOption3.defaultMessage,
    value: 'satellite',
    idName: 'Satellite ID',
    idValue: 'satellite_id',
  },
  {
    label: sharedMessages.dataCollectorOption4.defaultMessage,
    value: 'discovery',
    idName: 'Discovery ID',
    idValue: 'discovery_id',
  },
  {
    label: sharedMessages.dataCollectorOption5.defaultMessage,
    value: '!puptoo',
  },
];

export const systemTypeOptions = [
  {
    label: sharedMessages.systemTypeOption1.defaultMessage,
    value: 'conventional',
    packageBasedValues: ['conventional'],
  },
  {
    label: sharedMessages.systemTypeOption2.defaultMessage,
    value: 'bootc',
    imageBasedValues: ['bootc', 'edge'],
  },
];

export const workloadOptions = [
  { label: sharedMessages.workloadOption1.defaultMessage, value: 'ansible' },
  {
    label: sharedMessages.workloadOption2.defaultMessage,
    value: 'crowdstrike',
  },
  { label: sharedMessages.workloadOption3.defaultMessage, value: 'ibm_db2' },
  {
    label: sharedMessages.workloadOption4.defaultMessage,
    value: 'intersystems',
  },
  { label: sharedMessages.workloadOption5.defaultMessage, value: 'mssql' },
  { label: sharedMessages.workloadOption6.defaultMessage, value: 'oracle_db' },
  { label: sharedMessages.workloadOption7.defaultMessage, value: 'rhel_ai' },
  { label: sharedMessages.workloadOption8.defaultMessage, value: 'sap' },
  { label: sharedMessages.workloadOption9.defaultMessage, value: 'satellite' },
];

/** Maps workload filter keys to system_profile.workloads.* API filter shapes (presence). */
export const WORKLOAD_API_MAP = {
  sap: { is: 'not_nil' },
  ansible: { is: 'not_nil' },
  mssql: { is: 'not_nil' },
  crowdstrike: { is: 'not_nil' },
  ibm_db2: { is: 'not_nil' },
  oracle_db: { is: 'not_nil' },
  intersystems: { is: 'not_nil' },
  rhel_ai: { is: 'not_nil' },
  satellite: { is: 'not_nil' },
};

function filterToGroup(filter = [], valuesKey = 'values') {
  return filter.reduce(
    (accGroup, group) => ({
      ...accGroup,
      [group.key]: group[valuesKey].reduce(
        (acc, curr) => ({
          ...acc,
          [curr.key]: {
            isSelected: true,
            group: curr.group,
            item: {
              meta: {
                tag: {
                  key: curr.tagKey,
                  value: curr.value,
                },
              },
            },
          },
        }),
        {},
      ),
    }),
    {},
  );
}

export const arrayToSelection = (selected) =>
  selected.reduce(
    (acc, { cells: [key, value, namespace] }) => ({
      ...acc,
      [namespace]: {
        ...acc[namespace?.title || namespace],
        [`${key?.title || key}=${value?.title || value}`]: {
          isSelected: true,
          group: {
            value: namespace?.title || namespace,
            label: namespace?.title || namespace,
          },
          item: {
            tagKey: key?.title || key,
            tagValue: value?.title || value,
            value: `${key?.title || key}=${value?.title || value}`,
            id: `${key?.title || key}-${value?.title || value}`,
            meta: {
              tag: { key: key?.title || key, value: value?.title || value },
            },
          },
        },
      },
    }),
    {},
  );

export function reduceFilters(filters = []) {
  return filters.reduce(
    (acc, oneFilter) => {
      if (oneFilter.value === TEXT_FILTER) {
        return { ...acc, textFilter: oneFilter.filter };
      } else if ('tagFilters' in oneFilter) {
        return {
          ...acc,
          tagFilters: filterToGroup(oneFilter.tagFilters),
        };
      }

      const foundKey = [
        'staleFilter',
        'registeredWithFilter',
        'osFilter',
        'updateMethodFilter',
        'lastSeenFilter',
        'hostGroupFilter',
        '',
        'systemTypeFilter',
        'workloadFilter',
      ].find((item) => Object.keys(oneFilter).includes(item));

      return {
        ...acc,
        ...(foundKey && { [foundKey]: oneFilter[foundKey] }),
      };
    },
    {
      textFilter: '',
      tagFilters: {},
    },
  );
}

export const reloadWrapper = (event, callback) => {
  return {
    ...event,
    payload: event.payload.then((data) => {
      callback();
      return data;
    }),
  };
};

export const isEmpty = (check) => !check || check?.length === 0;

export const generateFilter = (
  status,
  source,
  tagsFilter,
  filterbyName,
  operatingSystem,
  updateMethodFilter,
  hostGroupFilter,
  lastSeenFilter,
  systemTypeFilter,
  workloadFilter,
) =>
  [
    !isEmpty(status) && {
      staleFilter: Array.isArray(status) ? status : [status],
    },
    !isEmpty(tagsFilter) && {
      tagFilters: Array.isArray(tagsFilter) ? tagsFilter : [tagsFilter],
    },
    !isEmpty(source) && {
      registeredWithFilter: Array.isArray(source) ? source : [source],
    },
    !isEmpty(filterbyName) && {
      value: 'hostname_or_id',
      filter: Array.isArray(filterbyName) ? filterbyName[0] : filterbyName,
    },
    (!isEmpty(status) || !isEmpty(tagsFilter) || !isEmpty(filterbyName)) &&
      isEmpty(source) && {
        registeredWithFilter: [],
      },
    (!isEmpty(source) || !isEmpty(tagsFilter) || !isEmpty(filterbyName)) &&
      isEmpty(status) && {
        staleFilter: [],
      },
    !isEmpty(operatingSystem) &&
      Object.keys(operatingSystem).length && {
        osFilter: operatingSystem,
      },
    !isEmpty(lastSeenFilter) && {
      lastSeenFilter: Array.isArray(lastSeenFilter)
        ? { mark: lastSeenFilter[0], ...lastSeenDefaults[lastSeenFilter[0]] }
        : [lastSeenFilter],
    },
    !isEmpty(updateMethodFilter) && {
      updateMethodFilter: Array.isArray(updateMethodFilter)
        ? updateMethodFilter
        : [updateMethodFilter],
    },
    !isEmpty(hostGroupFilter) && {
      hostGroupFilter: Array.isArray(hostGroupFilter)
        ? hostGroupFilter
        : [hostGroupFilter],
    },
    !isEmpty(systemTypeFilter) && {
      systemTypeFilter: Array.isArray(systemTypeFilter)
        ? systemTypeFilter
        : [systemTypeFilter],
    },
    !isEmpty(workloadFilter) && {
      workloadFilter: Array.isArray(workloadFilter)
        ? workloadFilter
        : [workloadFilter],
    },
  ].filter(Boolean);

export const systemTypeContent = {
  imageLabel: sharedMessages.imageModeLabel.defaultMessage,
  packageLabel: sharedMessages.packageModeLabel.defaultMessage,
  imageContent: (
    <Content>
      <Content component="p">
        <FormattedMessage {...sharedMessages.imageModeExplanation} />
      </Content>
      <Content component="p">
        <FormattedMessage {...sharedMessages.imageModeDetails} />
      </Content>
    </Content>
  ),
  packageContent: (
    <Content>
      <Content component="p">
        <FormattedMessage {...sharedMessages.packageModeExplanation} />
      </Content>
    </Content>
  ),
};

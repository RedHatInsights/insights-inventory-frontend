import type { SystemProfileWorkloads } from '@redhat-cloud-services/host-inventory-client';
import { defineMessages } from 'react-intl';

/**
 * Toolbar workload filter options. `value` is the key under `system_profile.workloads`
 * (see system_profile.spec.yaml → SystemProfile.properties.workloads.properties).
 */
const workloadMessages = defineMessages({
  ansible: {
    id: 'inventory.filters.workload.options.ansible-automation-platform',
    defaultMessage: 'Ansible Automation Platform',
  },
  crowdstrike: {
    id: 'inventory.filters.workload.options.crowdstrike',
    defaultMessage: 'CrowdStrike',
  },
  ibmDb2: {
    id: 'inventory.filters.workload.options.ibm-db2',
    defaultMessage: 'IBM DB2',
  },
  interSystems: {
    id: 'inventory.filters.workload.options.intersystems',
    defaultMessage: 'InterSystems',
  },
  microsoftSql: {
    id: 'inventory.filters.workload.options.microsoft-sql',
    defaultMessage: 'Microsoft SQL',
  },
  oracleDb: {
    id: 'inventory.filters.workload.options.oracle-db',
    defaultMessage: 'Oracle DB',
  },
  rhelAi: {
    id: 'inventory.filters.workload.options.rhel-ai',
    defaultMessage: 'RHEL AI',
  },
  satellite: {
    id: 'inventory.filters.workload.options.satellite',
    defaultMessage: 'Satellite',
  },
  sap: {
    id: 'inventory.filters.workload.options.sap',
    defaultMessage: 'SAP',
  },
});

export const WORKLOAD_FILTER_OPTIONS = [
  {
    label: workloadMessages.ansible.defaultMessage,
    value: 'ansible',
    message: workloadMessages.ansible,
  },
  {
    label: workloadMessages.crowdstrike.defaultMessage,
    value: 'crowdstrike',
    message: workloadMessages.crowdstrike,
  },
  {
    label: workloadMessages.ibmDb2.defaultMessage,
    value: 'ibm_db2',
    message: workloadMessages.ibmDb2,
  },
  {
    label: workloadMessages.interSystems.defaultMessage,
    value: 'intersystems',
    message: workloadMessages.interSystems,
  },
  {
    label: workloadMessages.microsoftSql.defaultMessage,
    value: 'mssql',
    message: workloadMessages.microsoftSql,
  },
  {
    label: workloadMessages.oracleDb.defaultMessage,
    value: 'oracle_db',
    message: workloadMessages.oracleDb,
  },
  {
    label: workloadMessages.rhelAi.defaultMessage,
    value: 'rhel_ai',
    message: workloadMessages.rhelAi,
  },
  {
    label: workloadMessages.satellite.defaultMessage,
    value: 'satellite',
    message: workloadMessages.satellite,
  },
  {
    label: workloadMessages.sap.defaultMessage,
    value: 'sap',
    message: workloadMessages.sap,
  },
] as const;

/**
 * Nested `filter.system_profile.workloads` fragment for host list API.
 * Each key represents a workload name (e.g., 'sap', 'ansible') and uses a
 * presence check to filter hosts.
 */
export type WorkloadsPresenceFilter = Record<string, { is: 'not_nil' }>;

/**
 * Maps Workload checkbox values to `filter.system_profile.workloads` for the host list API.
 *
 * Each selected workload is sent as a presence check on that key. The backend
 * treats these as `not_nil` checks on the workload JSON object.
 * Query shape: `filter[system_profile][workloads][sap][is]=not_nil`
 *
 *  @param workloadKeys - Workload names from the toolbar filter state (e.g. `['sap', 'ansible']`)
 *  @returns            Profile Filter or undefined when there is nothing to filter
 */
export const buildWorkloadsFilter = (
  workloadKeys: string[] | undefined,
): WorkloadsPresenceFilter | undefined => {
  if (!workloadKeys?.length) {
    return undefined;
  }

  return Object.fromEntries(
    workloadKeys.map((key) => [key, { is: 'not_nil' as const }]),
  );
};

import React from 'react';
import { defineMessages } from 'react-intl';
import { generalMapper, workloadsDataMapper } from '../dataMapper';
import { Icon, ModalVariant, Tooltip } from '@patternfly/react-core';
import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
} from '@patternfly/react-icons';
import {
  AnsibleWorkloadsContent,
  SatelliteWorkloadsContent,
} from './WorkloadsModalContent';

const messages = defineMessages({
  sap: { id: 'inventory.system-details.workload.sap', defaultMessage: 'SAP' },
  sapIds: {
    id: 'inventory.system-details.workload.sap-ids',
    defaultMessage: 'SAP IDs (SID)',
  },
  sid: { id: 'inventory.system-details.workload.sid', defaultMessage: 'SID' },
  ansible: {
    id: 'inventory.system-details.workload.ansible',
    defaultMessage: 'Ansible Automation Platform',
  },
  mssql: {
    id: 'inventory.system-details.workload.microsoft-sql',
    defaultMessage: 'Microsoft SQL',
  },
  crowdstrike: {
    id: 'inventory.system-details.workload.crowdstrike',
    defaultMessage: 'CrowdStrike',
  },
  falconAid: {
    id: 'inventory.system-details.workload.falcon-aid',
    defaultMessage: 'Falcon AID',
  },
  falconBackend: {
    id: 'inventory.system-details.workload.falcon-backend',
    defaultMessage: 'Falcon backend',
  },
  falconVersion: {
    id: 'inventory.system-details.workload.falcon-version',
    defaultMessage: 'Falcon version',
  },
  rhelAi: {
    id: 'inventory.system-details.workload.rhel-ai',
    defaultMessage: 'RHEL AI',
  },
  amdGpuModels: {
    id: 'inventory.system-details.workload.amd-gpu-models',
    defaultMessage: 'AMD GPU models',
  },
  intelGaudiHpuModels: {
    id: 'inventory.system-details.workload.intel-gaudi-hpu-models',
    defaultMessage: 'Intel Gaudi HPU models',
  },
  nvidiaGpuModels: {
    id: 'inventory.system-details.workload.nvidia-gpu-models',
    defaultMessage: 'Nvidia GPU models',
  },
  rhelAiVersionId: {
    id: 'inventory.system-details.workload.rhel-ai-version-id',
    defaultMessage: 'RHEL AI version ID',
  },
  variant: {
    id: 'inventory.system-details.workload.variant',
    defaultMessage: 'Variant',
  },
  intersystems: {
    id: 'inventory.system-details.workload.intersystems',
    defaultMessage: 'InterSystems',
  },
  instanceName: {
    id: 'inventory.system-details.workload.instance-name',
    defaultMessage: 'Instance name',
  },
  product: {
    id: 'inventory.system-details.workload.product',
    defaultMessage: 'Product',
  },
  version: {
    id: 'inventory.system-details.workload.version',
    defaultMessage: 'Version',
  },
  running: {
    id: 'inventory.system-details.workload.running',
    defaultMessage: 'Running',
  },
  failed: {
    id: 'inventory.system-details.workload.failed',
    defaultMessage: 'Failed',
  },
  ibmDb2: {
    id: 'inventory.system-details.workload.ibm-db2',
    defaultMessage: 'IBM Db2',
  },
  oracleDatabase: {
    id: 'inventory.system-details.workload.oracle-database',
    defaultMessage: 'Oracle Database',
  },
  satellite: {
    id: 'inventory.system-details.workload.satellite',
    defaultMessage: 'Satellite',
  },
});

export const workloadConfigs = (handleClick, workloadsData, entity, intl) => {
  const format = (message) =>
    intl?.formatMessage ? intl.formatMessage(message) : message.defaultMessage;

  return [
    {
      type: 'sap',
      title: format(messages.sap),
      onClick: () =>
        handleClick(
          format(messages.sapIds),
          generalMapper(workloadsData.sap.sids, format(messages.sid)),
        ),
      target: 'sap_sids',
    },
    {
      type: 'ansible',
      title: format(messages.ansible),
      onClick: () =>
        handleClick(
          format(messages.ansible),
          {
            content: (
              <AnsibleWorkloadsContent
                ansible={workloadsData.ansible}
                entity={entity}
              />
            ),
          },
          ModalVariant.medium,
        ),
      target: 'ansible',
    },
    {
      type: 'mssql',
      title: format(messages.mssql),
      onClick: () =>
        handleClick(
          format(messages.mssql),
          workloadsDataMapper({
            data: [{ version: workloadsData.mssql.version }],
            intl,
          }),
        ),
      target: 'mssql',
    },
    {
      type: 'crowdstrike',
      title: format(messages.crowdstrike),
      onClick: () =>
        handleClick(
          format(messages.crowdstrike),
          workloadsDataMapper({
            data: [workloadsData.crowdstrike],
            fieldKeys: ['falcon_aid', 'falcon_backend', 'falcon_version'],
            columnTitles: [
              format(messages.falconAid),
              format(messages.falconBackend),
              format(messages.falconVersion),
            ],
            intl,
          }),
        ),
      target: 'crowdstrike',
    },
    {
      type: 'rhel_ai',
      title: format(messages.rhelAi),
      onClick: () =>
        handleClick(
          format(messages.rhelAi),
          workloadsDataMapper({
            data: [workloadsData.rhel_ai],
            fieldKeys: [
              'amd_gpu_models',
              'intel_gaudi_hpu_models',
              'nvidia_gpu_models',
              'rhel_ai_version_id',
              'variant',
            ],
            columnTitles: [
              format(messages.amdGpuModels),
              format(messages.intelGaudiHpuModels),
              format(messages.nvidiaGpuModels),
              format(messages.rhelAiVersionId),
              format(messages.variant),
            ],
            intl,
          }),
        ),
      target: 'rhel_ai',
    },
    {
      type: 'intersystems',
      title: format(messages.intersystems),
      onClick: () =>
        handleClick(
          format(messages.intersystems),
          workloadsDataMapper({
            data: workloadsData.intersystems.running_instances,
            fieldKeys: ['instance_name', 'product', 'version'],
            columnTitles: [
              format(messages.instanceName),
              format(messages.product),
              format(messages.version),
            ],
            intl,
          }),
        ),
      target: 'intersystems',
    },
    {
      type: 'ibm_db2',
      customRender: () => {
        const isRunning = workloadsData?.ibm_db2?.is_running;
        return (
          <>
            <Icon status={isRunning ? 'success' : 'warning'}>
              <Tooltip
                content={format(isRunning ? messages.running : messages.failed)}
              >
                {isRunning ? <CheckCircleIcon /> : <ExclamationTriangleIcon />}
              </Tooltip>
            </Icon>{' '}
            {format(messages.ibmDb2)}
          </>
        );
      },
    },
    {
      type: 'oracle_db',
      customRender: () => {
        const isRunning = workloadsData?.oracle_db?.is_running;
        return (
          <>
            <Icon status={isRunning ? 'success' : 'warning'}>
              <Tooltip
                content={format(isRunning ? messages.running : messages.failed)}
              >
                {isRunning ? <CheckCircleIcon /> : <ExclamationTriangleIcon />}
              </Tooltip>
            </Icon>{' '}
            {format(messages.oracleDatabase)}
          </>
        );
      },
    },
    {
      type: 'satellite',
      title: format(messages.satellite),
      onClick: () =>
        handleClick(
          format(messages.satellite),
          {
            content: (
              <SatelliteWorkloadsContent
                satellite={workloadsData.satellite}
                entity={entity}
              />
            ),
          },
          ModalVariant.medium,
        ),
      target: 'satellite',
    },
  ];
};

export const workloadsTypesKeys = [
  'ansible',
  'crowdstrike',
  'ibm_db2',
  'intersystems',
  'mssql',
  'oracle_db',
  'rhel_ai',
  'sap',
  'satellite',
];

import React from 'react';
import { defineMessages, useIntl } from 'react-intl';
import PropTypes from 'prop-types';
import LoadingCard, { getDefaultColumnModifier } from '../LoadingCard';
import TitleWithPopover from '../TitleWithPopover';
import { extraShape } from '../../../constants';
import { workloadsTypesKeys } from './SystemCardConfigs';
import WorkloadsSection from './Workloads';
import { NameInlineEdit } from './NameInlineEdit';
import { useSelector } from 'react-redux';
import { useAddNotification } from '@redhat-cloud-services/frontend-components-notifications/hooks';
import { patchHostById } from '../../../api/hostInventoryApi';
import { ClipboardCopy } from '@patternfly/react-core';
import { generalInfoMessages } from '../messages';
import { commonMessages } from '../../../i18n/commonMessages';

const messages = defineMessages({
  cardTitle: {
    id: 'inventory.system-details.system-card.title',
    defaultMessage: 'System properties',
  },
  hostName: {
    id: 'inventory.system-details.system-card.host-name',
    defaultMessage: 'Host name',
  },
  hostNameHelp: {
    id: 'inventory.system-details.system-card.host-name-help',
    defaultMessage: 'Name imported from the system.',
  },
  displayName: {
    id: 'inventory.system-details.system-card.display-name',
    defaultMessage: 'Display name',
  },
  displayNameHelp: {
    id: 'inventory.system-details.system-card.display-name-help',
    defaultMessage: 'System name displayed in an inventory list.',
  },
  workloads: {
    id: 'inventory.system-details.system-card.workloads',
    defaultMessage: 'Workloads',
  },
  workspace: {
    id: 'inventory.system-details.system-card.workspace',
    defaultMessage: 'Workspace',
  },
  ansibleHostname: {
    id: 'inventory.system-details.system-card.ansible-hostname',
    defaultMessage: 'Ansible hostname',
  },
  ansibleHostnameHelp: {
    id: 'inventory.system-details.system-card.ansible-hostname-help',
    defaultMessage: 'Hostname that is used in playbooks by Remediations.',
  },
  editInitiatedTitle: {
    id: 'inventory.system-details.system-card.edit-initiated.title',
    defaultMessage: 'Display name change operation initiated',
  },
  editInitiatedDescription: {
    id: 'inventory.system-details.system-card.edit-initiated.description',
    defaultMessage: 'Display name change of {displayName} started.',
  },
  editFinished: {
    id: 'inventory.system-details.system-card.edit-finished',
    defaultMessage: 'Display name has been changed to {displayName}',
  },
  editFailedTitle: {
    id: 'inventory.system-details.system-card.edit-failed.title',
    defaultMessage: 'Display name failed to be changed',
  },
  requestFailed: {
    id: 'inventory.system-details.system-card.request-failed',
    defaultMessage:
      'There was an error processing the request. Please try again.',
  },
});

const SystemCard = ({
  writePermissions,
  handleClick,
  hasHostName = true,
  hasDisplayName = true,
  hasAnsibleHostname = true,
  hasWorkspace = true,
  extra = [],
  entity,
  fetchEntity,
}) => {
  const intl = useIntl();
  const addNotification = useAddNotification();

  const systemProfile = useSelector(
    (state) => state.systemProfileStore.systemProfile,
  );
  const workloadsData = systemProfile && systemProfile.workloads;

  const detailLoaded = systemProfile && systemProfile.loaded;

  const onSubmit = async (value, isAnsible = false) => {
    addNotification({
      id: 'change-display-name-initiated',
      variant: 'info',
      title: intl.formatMessage(messages.editInitiatedTitle),
      description: intl.formatMessage(messages.editInitiatedDescription, {
        displayName: entity?.display_name,
      }),
      dismissable: true,
    });

    try {
      await patchHostById({
        hostIdList: [entity.id],
        patchHostIn: isAnsible
          ? { ansible_host: value }
          : { display_name: value },
      });

      addNotification({
        variant: 'success',
        title: intl.formatMessage(messages.editFinished, {
          displayName: value,
        }),
        dismissable: true,
      });

      await fetchEntity();
    } catch (error) {
      addNotification({
        variant: 'danger',
        title: intl.formatMessage(messages.editFailedTitle),
        description: intl.formatMessage(messages.requestFailed),
        dismissable: true,
      });

      console.error(error);
    }
  };

  const getAnsibleHost = (entity) => {
    return entity?.ansible_host || entity?.fqdn || entity?.id;
  };

  const checkWorkloadsKeys = (input = {}, referenceKeys) => {
    return referenceKeys.filter(
      (key) => typeof input[key] === 'object' && input[key] !== null,
    );
  };

  const workloadsTypes = checkWorkloadsKeys(workloadsData, workloadsTypesKeys);

  const items = [
    ...(hasHostName
      ? [
          {
            title: (
              <TitleWithPopover
                title={intl.formatMessage(messages.hostName)}
                content={intl.formatMessage(messages.hostNameHelp)}
              />
            ),
            value:
              entity?.fqdn != null ? (
                <ClipboardCopy
                  isReadOnly
                  variant="inline-compact"
                  truncation={{ maxCharsDisplayed: 32 }}
                  copyAriaLabel={intl.formatMessage(
                    commonMessages.copyToClipboard,
                  )}
                  hoverTip={intl.formatMessage(commonMessages.copyToClipboard)}
                  clickTip={intl.formatMessage(
                    commonMessages.copiedToClipboard,
                  )}
                >
                  {entity.fqdn}
                </ClipboardCopy>
              ) : (
                ''
              ),
            size: 'md',
            customClass: 'sentry-mask data-hj-suppress',
          },
        ]
      : []),
    ...(workloadsTypes.length > 0
      ? [
          {
            title: intl.formatMessage(messages.workloads),
            size: 'md',
            value: (
              <WorkloadsSection
                handleClick={handleClick}
                workloadsData={workloadsData}
                workloadsTypes={workloadsTypes}
                entity={entity}
              />
            ),
          },
        ]
      : [
          {
            title: intl.formatMessage(messages.workloads),
            size: 'md',
            value: intl.formatMessage(generalInfoMessages.notAvailable),
          },
        ]),
    ...(hasDisplayName
      ? [
          {
            title: (
              <TitleWithPopover
                title={intl.formatMessage(messages.displayName)}
                content={intl.formatMessage(messages.displayNameHelp)}
              />
            ),
            value: (
              <NameInlineEdit
                textValue={entity?.display_name || ''}
                onSubmit={(value) => onSubmit(value)}
                writePermissions={writePermissions}
                showCopyButton
              />
            ),
            size: 'md',
            customClass: 'sentry-mask data-hj-suppress',
          },
        ]
      : []),
    ...(hasWorkspace
      ? [
          {
            title: intl.formatMessage(messages.workspace),
            value:
              (entity?.groups?.length > 0 && entity?.groups?.[0]?.name) || '',
            size: 'md',
            customClass: 'sentry-mask data-hj-suppress',
            target: `/workspaces/${entity?.groups?.[0]?.id}`,
          },
        ]
      : []),
    ...(hasAnsibleHostname
      ? [
          {
            title: (
              <TitleWithPopover
                title={intl.formatMessage(messages.ansibleHostname)}
                content={intl.formatMessage(messages.ansibleHostnameHelp)}
              />
            ),
            value: (
              <NameInlineEdit
                textValue={getAnsibleHost(entity) || ''}
                writePermissions={writePermissions}
                onSubmit={(value) => onSubmit(value, true)}
                showCopyButton
              />
            ),
            size: 'md',
            customClass: 'sentry-mask data-hj-suppress',
          },
        ]
      : []),
    ...extra.map(({ onClick, ...item }) => ({
      ...item,
      ...(onClick && {
        onClick: (e, handleClick) => {
          // If the original onClick expects two arguments, call as is
          if (onClick.length >= 2) {
            return onClick(e, handleClick);
          }
          // Otherwise, call with just the event
          return onClick(e);
        },
      }),
    })),
  ];

  return (
    <LoadingCard
      title={intl.formatMessage(messages.cardTitle)}
      isLoading={!detailLoaded}
      cardId="system-card"
      columnModifier={getDefaultColumnModifier(items)}
      items={items}
    />
  );
};

SystemCard.propTypes = {
  setDisplayName: PropTypes.func,
  setAnsibleHost: PropTypes.func,
  writePermissions: PropTypes.bool,
  handleClick: PropTypes.func,
  hasHostName: PropTypes.bool,
  hasDisplayName: PropTypes.bool,
  hasAnsibleHostname: PropTypes.bool,
  hasWorkspace: PropTypes.bool,
  extra: PropTypes.arrayOf(extraShape),
  entity: PropTypes.object,
  fetchEntity: PropTypes.func,
};

export default SystemCard;

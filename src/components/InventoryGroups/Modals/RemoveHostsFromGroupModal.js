import React from 'react';
import { useIntl } from 'react-intl';
import PropTypes from 'prop-types';
import Modal from './Modal';
import useApiWithToast from '../utils/apiWithToast';
import { removeHostsFromGroup } from '../utils/api';
import componentTypes from '@data-driven-forms/react-form-renderer/component-types';
import { AlertActionLink, Content } from '@patternfly/react-core';
import { workspaceMessages } from '../messages';

const schema = (hosts, intl) => {
  const hostsInGroup = hosts.filter(({ groups }) => groups.length > 0); // selection can contain ungroupped hosts
  const groupName = hostsInGroup[0].groups[0].name;

  return {
    fields: [
      {
        component: componentTypes.PLAIN_TEXT,
        name: 'warning-message',
        label:
          hostsInGroup.length === 1 ? (
            <Content component="p" data-testid="desc">
              {intl.formatMessage(workspaceMessages.removeDescriptionOne, {
                systemName: <strong>{hostsInGroup[0].display_name}</strong>,
                workspaceName: <strong>{groupName}</strong>,
              })}
            </Content>
          ) : (
            <Content component="p" data-testid="desc">
              {intl.formatMessage(workspaceMessages.removeDescriptionMany, {
                count: <strong>{hostsInGroup.length}</strong>,
                workspaceName: <strong>{groupName}</strong>,
              })}
            </Content>
          ),
      },
    ],
  };
};

const statusMessages = (hosts, intl) => {
  const hostsInGroup = hosts.filter(({ groups }) => groups.length > 0);
  const groupName = hostsInGroup[0].groups[0].name;

  return hostsInGroup.length === 1
    ? {
        onSuccess: {
          title: intl.formatMessage(workspaceMessages.removeSuccessOne, {
            workspaceName: groupName,
          }),
          actionLinks: (
            <AlertActionLink onClick={() => window.location.reload()}>
              {intl.formatMessage(workspaceMessages.refresh)}
            </AlertActionLink>
          ),
        },
        onError: {
          title: intl.formatMessage(workspaceMessages.removeErrorOne, {
            workspaceName: groupName,
          }),
        },
      }
    : {
        onSuccess: {
          title: intl.formatMessage(workspaceMessages.removeSuccessMany, {
            count: hostsInGroup.length,
            workspaceName: groupName,
          }),
          actionLinks: (
            <AlertActionLink onClick={() => window.location.reload()}>
              {intl.formatMessage(workspaceMessages.refresh)}
            </AlertActionLink>
          ),
        },
        onError: {
          title: intl.formatMessage(workspaceMessages.removeErrorMany, {
            count: hostsInGroup.length,
            workspaceName: groupName,
          }),
        },
      };
};

const RemoveHostsFromGroupModal = ({
  isModalOpen,
  setIsModalOpen,
  modalState: hosts,
  reloadData,
  reloadTimeout,
}) => {
  const intl = useIntl();
  const apiWithToast = useApiWithToast();
  const groupId = hosts.find(({ groups }) => groups.length > 0).groups[0].id;

  const handleRemoveHosts = () =>
    apiWithToast(
      () =>
        removeHostsFromGroup(
          groupId,
          hosts.map(({ id }) => id),
        ),
      statusMessages(hosts, intl),
    );

  return (
    <Modal
      isModalOpen={isModalOpen}
      closeModal={() => setIsModalOpen(false)}
      title={intl.formatMessage(workspaceMessages.removeFromWorkspace)}
      variant="primary"
      submitLabel={intl.formatMessage(workspaceMessages.removeSubmit)}
      schema={schema(hosts, intl)}
      onSubmit={handleRemoveHosts}
      reloadData={reloadData}
      reloadTimeout={reloadTimeout}
    />
  );
};

RemoveHostsFromGroupModal.propTypes = {
  modalState: PropTypes.arrayOf(
    PropTypes.shape({
      display_name: PropTypes.string,
      id: PropTypes.string,
      groups: PropTypes.arrayOf(
        PropTypes.shape({
          id: PropTypes.string,
          name: PropTypes.string,
        }),
      ),
    }),
  ).isRequired,
  isModalOpen: PropTypes.bool.isRequired,
  setIsModalOpen: PropTypes.func.isRequired,
  reloadData: PropTypes.func,
  reloadTimeout: PropTypes.number,
};

export default RemoveHostsFromGroupModal;

import './AddSelectedHostsToGroupModal.scss';

import React, { useState } from 'react';
import { useIntl } from 'react-intl';
import PropTypes from 'prop-types';
import Modal from './Modal';
import { addHostsToGroupById } from '../utils/api';
import useApiWithToast from '../utils/apiWithToast';
import { CreateGroupButton } from '../SmallComponents/CreateGroupButton';
import { addHostSchema } from './ModalSchemas/schemes';
import CreateGroupModal from './CreateGroupModal';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';
import { useKesselMigrationFeatureFlag } from '../../../Utilities/hooks/useKesselMigrationFeatureFlag';
import { workspaceMessages } from '../messages';

const AddSelectedHostsToGroupModal = ({
  isModalOpen,
  setIsModalOpen,
  modalState: hosts,
  reloadData,
}) => {
  const intl = useIntl();
  const chrome = useChrome();
  const apiWithToast = useApiWithToast();
  const isKesselEnabled = useKesselMigrationFeatureFlag();
  const [isCreateGroupModalOpen, setIsCreateGroupModalOpen] = useState(false);
  const handleAddDevices = (values) => {
    const group = JSON.parse(values.group); // parse is a workaround for https://github.com/data-driven-forms/react-forms/issues/1401
    const statusMessages = {
      onSuccess: {
        title: intl.formatMessage(workspaceMessages.success),
        description: intl.formatMessage(workspaceMessages.addHostsSuccess, {
          count: hosts.length,
          workspaceName: group.name,
        }),
      },
      onError: {
        title: intl.formatMessage(workspaceMessages.error),
        description: intl.formatMessage(
          hosts.length > 1
            ? workspaceMessages.addHostErrorMany
            : workspaceMessages.addHostErrorOne,
          hosts.length > 1
            ? { count: hosts.length, workspaceName: group.name }
            : {
                systemName: hosts[0].display_name,
                workspaceName: group.name,
              },
        ),
      },
    };

    apiWithToast(
      () =>
        addHostsToGroupById(
          group.id,
          hosts.map(({ id }) => id),
        ),
      statusMessages,
    );
  };

  return (
    <>
      {!isCreateGroupModalOpen && (
        <Modal
          isModalOpen={isModalOpen}
          closeModal={() => setIsModalOpen(false)}
          title={intl.formatMessage(workspaceMessages.addToWorkspaceHeading)}
          submitLabel={intl.formatMessage(
            workspaceMessages.addToWorkspaceSubmit,
          )}
          schema={addHostSchema(hosts, chrome, isKesselEnabled, intl)}
          additionalMappers={{
            'create-group-btn': {
              component: CreateGroupButton,
              closeModal: () => setIsCreateGroupModalOpen(true),
            },
          }}
          onSubmit={handleAddDevices}
          reloadData={reloadData}
          modalClassName="add-selected-to-group-modal"
          appendTo={() => document.querySelector('.inventory') || document.body}
        />
      )}
      {isCreateGroupModalOpen && (
        <CreateGroupModal
          isModalOpen={isCreateGroupModalOpen}
          setIsModalOpen={setIsCreateGroupModalOpen}
          //modal before prop tells create group modal that it should
          //reopen add host modal when user closes create group modal
          modalBefore={true}
          setterOfModalBefore={setIsModalOpen}
        />
      )}
    </>
  );
};

AddSelectedHostsToGroupModal.propTypes = {
  modalState: PropTypes.arrayOf(
    PropTypes.shape({
      display_name: PropTypes.string,
      id: PropTypes.string,
    }),
  ).isRequired,
  isModalOpen: PropTypes.bool,
  setIsModalOpen: PropTypes.func,
  reloadData: PropTypes.func,
};

export default AddSelectedHostsToGroupModal;

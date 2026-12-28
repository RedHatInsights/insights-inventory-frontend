import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useIntl } from 'react-intl';
import componentTypes from '@data-driven-forms/react-form-renderer/component-types';
import RepoModal from './Modal';
import { deleteGroupsById, getGroupsByIds } from '../utils/api';
import {
  Backdrop,
  Bullseye,
  Button,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Spinner,
  Content,
} from '@patternfly/react-core';
import useApiWithToast from '../utils/apiWithToast';
import useFetchBatched from '../../../Utilities/hooks/useFetchBatched';
import { workspaceMessages } from '../messages';

const generateSchema = (groups, intl) => ({
  fields: [
    {
      component: componentTypes.PLAIN_TEXT,
      name: 'warning-message',
      label: (
        <Content component="p">
          {intl.formatMessage(
            groups.length > 1
              ? workspaceMessages.deleteManyDescription
              : workspaceMessages.deleteOneDescription,
            groups.length > 1
              ? { count: <strong>{groups.length}</strong> }
              : { name: <strong>{groups[0]?.name}</strong> },
          )}
        </Content>
      ),
    },
  ],
});

const generateContent = (groups = [], intl) => ({
  title: intl.formatMessage(
    groups.length > 1
      ? workspaceMessages.deleteConfirmMany
      : workspaceMessages.deleteConfirmOne,
  ),
  titleIconVariant: 'warning',
  submitLabel: intl.formatMessage(workspaceMessages.deleteSubmit),
  schema: generateSchema(groups, intl),
});

const DeleteGroupModal = ({
  isModalOpen,
  setIsModalOpen,
  reloadData,
  groupIds,
}) => {
  const intl = useIntl();
  const apiWithToast = useApiWithToast();
  const [fetchedGroups, setFetchedGroups] = useState(undefined);
  const groupsAreEmpty = (fetchedGroups || []).every(
    ({ host_count: hostCount }) => hostCount === 0,
  );
  const [isLoading, setIsLoading] = useState(true);
  const { fetchBatchedInline } = useFetchBatched();

  useEffect(() => {
    // check that all groups are empty before deletion
    let ignore = false;

    const verifyGroupsAreEmpty = async () => {
      const fetchedGroups = await fetchBatchedInline(getGroupsByIds, groupIds);

      if (!ignore) {
        setFetchedGroups(fetchedGroups.flatMap(({ results }) => results));
        setIsLoading(false);
      }

      // TODO: treat the error case
    };

    verifyGroupsAreEmpty();

    return () => {
      ignore = true;
    };
  }, []);

  const handleDeleteGroup = () => {
    const statusMessages = {
      onSuccess: {
        title: intl.formatMessage(workspaceMessages.success),
        description: intl.formatMessage(
          groupIds.length > 1
            ? workspaceMessages.deleteManySuccess
            : workspaceMessages.deleteOneSuccess,
          {
            count: groupIds.length,
            name: fetchedGroups?.[0]?.name,
          },
        ),
      },
      onError: {
        title: intl.formatMessage(workspaceMessages.error),
        description: intl.formatMessage(
          groupIds.length > 1
            ? workspaceMessages.deleteErrorMany
            : workspaceMessages.deleteErrorOne,
          {
            count: groupIds.length,
            name: fetchedGroups?.[0]?.name,
          },
        ),
      },
    };
    apiWithToast(() => deleteGroupsById(groupIds), statusMessages);
  };

  return isLoading ? (
    <Backdrop>
      <Bullseye>
        <Spinner
          aria-label={intl.formatMessage(
            workspaceMessages.deleteSpinnerAriaLabel,
          )}
          aria-valueText={intl.formatMessage(
            workspaceMessages.deleteSpinnerValueText,
          )}
        />
      </Bullseye>
    </Backdrop>
  ) : !groupsAreEmpty ? ( // groups must have no systems to be deleted
    <Modal
      variant="small"
      isOpen={isModalOpen}
      onClose={() => setIsModalOpen(false)}
    >
      <ModalHeader
        title={
          fetchedGroups.length > 1
            ? intl.formatMessage(workspaceMessages.deleteBlockedHeadingMany)
            : intl.formatMessage(workspaceMessages.deleteBlockedHeadingOne)
        }
        titleIconVariant="danger"
      />
      <ModalBody>
        {fetchedGroups.length > 1 ? (
          <Content component="p">
            {intl.formatMessage(workspaceMessages.deleteBlockedMany)}
          </Content>
        ) : (
          <Content component="p">
            {intl.formatMessage(workspaceMessages.deleteBlockedOne, {
              name: <strong>{fetchedGroups[0].name}</strong>,
            })}
          </Content>
        )}
      </ModalBody>
      <ModalFooter>
        <Button variant="primary" onClick={() => setIsModalOpen(false)}>
          {intl.formatMessage(workspaceMessages.deleteClose)}
        </Button>
      </ModalFooter>
    </Modal>
  ) : (
    <RepoModal
      isModalOpen={isModalOpen}
      closeModal={() => setIsModalOpen(false)}
      onSubmit={handleDeleteGroup}
      reloadData={reloadData}
      {...generateContent(fetchedGroups, intl)}
    />
  );
};

DeleteGroupModal.propTypes = {
  groupIds: PropTypes.arrayOf(PropTypes.string).isRequired,
  isModalOpen: PropTypes.bool,
  setIsModalOpen: PropTypes.func,
  reloadData: PropTypes.func,
};
export default DeleteGroupModal;

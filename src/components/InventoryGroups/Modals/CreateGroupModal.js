import React, { useCallback, useMemo } from 'react';
import PropTypes from 'prop-types';
import { useIntl } from 'react-intl';
import {
  createGroupSchema,
  WorkspaceNameTextField,
} from './ModalSchemas/schemes';
import Modal from './Modal';
import useApiWithToast from '../utils/apiWithToast';
import { createGroup } from '../../../api/hostInventoryApi';
import { componentTypes } from '@data-driven-forms/react-form-renderer';
import {
  createWorkspaceNameValidator,
  validateWorkspaceName,
} from './utils/workspaceNameValidator';
import { workspaceMessages } from '../messages';

export const validate = (value = '') =>
  validateWorkspaceName(value, { trim: true, skipEmpty: true });

const CreateGroupModal = ({
  isModalOpen,
  setIsModalOpen,
  reloadData,
  modalBefore = false,
  setterOfModalBefore,
}) => {
  const intl = useIntl();
  const apiWithToast = useApiWithToast();

  const handleCreateGroup = useCallback(
    (values) => {
      const statusMessages = {
        onSuccess: {
          title: intl.formatMessage(workspaceMessages.success),
          description: intl.formatMessage(workspaceMessages.createDescription, {
            name: values.name,
          }),
        },
        onError: {
          title: intl.formatMessage(workspaceMessages.error),
          description: intl.formatMessage(
            workspaceMessages.createErrorDescription,
          ),
        },
      };
      return apiWithToast(
        () => createGroup({ groupIn: values }),
        statusMessages,
      );
    },
    [apiWithToast, intl],
  );

  const schema = useMemo(() => {
    return createGroupSchema(
      createWorkspaceNameValidator({
        trim: true,
        skipEmpty: true,
        duplicateNameMessage: intl.formatMessage(
          workspaceMessages.nameAlreadyExists,
        ),
      }),
      intl,
    );
  }, [intl]);

  const onClose = () => {
    if (modalBefore) {
      setIsModalOpen(false);
      setterOfModalBefore(true);
    } else {
      setIsModalOpen(false);
    }
  };

  return (
    <Modal
      isModalOpen={isModalOpen}
      closeModal={onClose}
      title={intl.formatMessage(workspaceMessages.createHeading)}
      submitLabel={intl.formatMessage(workspaceMessages.createSubmit)}
      schema={schema}
      validateOnBlur={false}
      reloadData={reloadData}
      onSubmit={handleCreateGroup}
      additionalMappers={{
        [componentTypes.TEXT_FIELD]: WorkspaceNameTextField,
      }}
    />
  );
};

export default CreateGroupModal;

CreateGroupModal.propTypes = {
  isModalOpen: PropTypes.bool,
  setIsModalOpen: PropTypes.func,
  reloadData: PropTypes.func,
  modalBefore: PropTypes.bool,
  setterOfModalBefore: PropTypes.func,
};

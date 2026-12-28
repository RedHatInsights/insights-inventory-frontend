import React, { useMemo } from 'react';
import PropTypes from 'prop-types';
import { useIntl } from 'react-intl';
import validatorTypes from '@data-driven-forms/react-form-renderer/validator-types';
import componentTypes from '@data-driven-forms/react-form-renderer/component-types';
import Modal from './Modal';
import { updateGroupById } from '../utils/api';
import { createNameValidator } from '../helpers/validate';
import useApiWithToast from '../utils/apiWithToast';
import { WorkspaceNameTextField } from './ModalSchemas/schemes';
import { createWorkspaceNameValidator } from './utils/workspaceNameValidator';
import { workspaceMessages } from '../messages';

const renameGroupSchema = (namePresenceValidator, intl) => ({
  fields: [
    {
      component: componentTypes.TEXT_FIELD,
      name: 'name',
      label: intl.formatMessage(workspaceMessages.name),
      helperText: intl.formatMessage(workspaceMessages.nameHelper),
      isRequired: true,
      validate: [
        namePresenceValidator,
        { type: validatorTypes.REQUIRED },
        { type: validatorTypes.MAX_LENGTH, threshold: 50 },
        createNameValidator(intl.formatMessage(workspaceMessages.invalidName)),
      ],
    },
  ],
});

const RenameGroupModal = ({
  isModalOpen,
  setIsModalOpen,
  modalState,
  reloadData,
}) => {
  const intl = useIntl();
  const { id, name } = modalState;
  const apiWithToast = useApiWithToast();

  const handleRenameModal = (values) => {
    const statusMessages = {
      onSuccess: {
        title: intl.formatMessage(workspaceMessages.success),
        description: intl.formatMessage(
          workspaceMessages.renameSuccessDescription,
          { name, newName: values.name },
        ),
      },
      onError: {
        title: intl.formatMessage(workspaceMessages.error),
        description: intl.formatMessage(
          workspaceMessages.renameErrorDescription,
        ),
      },
    };
    apiWithToast(
      () => updateGroupById(id, { name: values.name }),
      statusMessages,
    );
  };

  const schema = useMemo(() => {
    return renameGroupSchema(
      createWorkspaceNameValidator({
        duplicateNameMessage: intl.formatMessage(
          workspaceMessages.nameAlreadyExists,
        ),
      }),
      intl,
    );
  }, [intl]);

  return (
    <Modal
      isModalOpen={isModalOpen}
      closeModal={() => setIsModalOpen(false)}
      title={intl.formatMessage(workspaceMessages.renameHeading)}
      submitLabel={intl.formatMessage(workspaceMessages.renameSubmit)}
      schema={schema}
      validateOnBlur={false}
      initialValues={modalState}
      onSubmit={handleRenameModal}
      reloadData={reloadData}
      additionalMappers={{
        [componentTypes.TEXT_FIELD]: WorkspaceNameTextField,
      }}
    />
  );
};

RenameGroupModal.propTypes = {
  modalState: PropTypes.shape({
    id: PropTypes.string,
    name: PropTypes.string,
  }),
  isModalOpen: PropTypes.bool,
  setIsModalOpen: PropTypes.func,
  reloadData: PropTypes.func,
};

export default RenameGroupModal;

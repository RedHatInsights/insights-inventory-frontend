import React from 'react';
import { Modal, ModalHeader, ModalBody } from '@patternfly/react-core';
import FormRenderer from '@data-driven-forms/react-form-renderer/form-renderer';
import FormTemplate from '@data-driven-forms/pf4-component-mapper/form-template';
import componentMapper from '@data-driven-forms/pf4-component-mapper/component-mapper';
import PropTypes from 'prop-types';
import { useIntl } from 'react-intl';
import { workspaceMessages } from '../messages';

const RepoModal = ({
  isModalOpen,
  title,
  titleIconVariant,
  closeModal,
  submitLabel,
  schema,
  initialValues,
  reloadData,
  reloadTimeout,
  size,
  onSubmit,
  customFormTemplate,
  additionalMappers,
  modalClassName,
  validateOnBlur,
  appendTo,
}) => {
  const intl = useIntl();

  return (
    <Modal
      ouiaId="group-modal"
      variant={size ?? 'small'}
      isOpen={isModalOpen}
      onClose={closeModal}
      className={modalClassName}
      appendTo={appendTo}
    >
      <ModalHeader title={title} titleIconVariant={titleIconVariant ?? null} />
      <ModalBody>
        <FormRenderer
          schema={schema}
          FormTemplate={
            customFormTemplate
              ? customFormTemplate
              : (props) => (
                  <FormTemplate
                    {...props}
                    submitLabel={submitLabel}
                    cancelLabel={intl.formatMessage(workspaceMessages.cancel)}
                    disableSubmit={['invalid']}
                  />
                )
          }
          initialValues={initialValues}
          validateOnBlur={validateOnBlur}
          componentMapper={
            additionalMappers
              ? { ...componentMapper, ...additionalMappers }
              : componentMapper
          }
          //reload comes from the table and fetches fresh data
          onSubmit={async (values) => {
            await onSubmit(values);

            if (reloadData !== undefined) {
              if (reloadTimeout) {
                setTimeout(async () => await reloadData(), reloadTimeout);
              } else {
                await reloadData();
              }
            }

            closeModal();
          }}
          onCancel={() => closeModal()}
          subscription={{ values: true }}
        />
      </ModalBody>
    </Modal>
  );
};

RepoModal.propTypes = {
  isModalOpen: PropTypes.bool,
  title: PropTypes.string,
  closeModal: PropTypes.func,
  reloadData: PropTypes.func,
  submitLabel: PropTypes.string,
  schema: PropTypes.object,
  initialValues: PropTypes.object,
  variant: PropTypes.string,
  onSubmit: PropTypes.func,
  size: PropTypes.string,
  additionalMappers: PropTypes.object,
  titleIconVariant: PropTypes.any,
  customFormTemplate: PropTypes.node,
  reloadTimeout: PropTypes.number,
  modalClassName: PropTypes.string,
  validateOnBlur: PropTypes.bool,
  appendTo: PropTypes.func,
};

RepoModal.defaultProps = {
  reloadTimeout: 500,
};

export default RepoModal;

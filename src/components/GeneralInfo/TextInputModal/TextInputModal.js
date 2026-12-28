import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { defineMessages, useIntl } from 'react-intl';

import {
  Button,
  FormHelperText,
  HelperText,
  HelperTextItem,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  TextInput,
  ValidatedOptions,
} from '@patternfly/react-core';

const messages = defineMessages({
  inputText: {
    id: 'inventory.system-details.text-input-modal.input-label',
    defaultMessage: 'input text',
  },
  modalLabel: {
    id: 'inventory.system-details.text-input-modal.modal-label-with-name',
    defaultMessage: '{label} - modal',
  },
  nameCannotBeBlank: {
    id: 'inventory.system-details.text-input-modal.name-required',
    defaultMessage: 'Name cannot be blank',
  },
  save: {
    id: 'inventory.system-details.text-input-modal.save',
    defaultMessage: 'Save',
  },
  cancel: {
    id: 'inventory.system-details.text-input-modal.cancel',
    defaultMessage: 'Cancel',
  },
});

const TextInputModal = ({
  title = '',
  isOpen = false,
  onCancel = () => {},
  onSubmit,
  ariaLabel,
  modalOuiaId,
  cancelOuiaId,
  confirmOuiaId,
  inputOuiaId,
  value: initialValue,
}) => {
  const intl = useIntl();
  const [value, setValue] = useState(initialValue || '');
  const resolvedAriaLabel = ariaLabel || intl.formatMessage(messages.inputText);
  const modalAriaLabel = intl.formatMessage(messages.modalLabel, {
    label: resolvedAriaLabel,
  });

  return (
    <Modal
      variant="small"
      className="ins-c-inventory__detail--edit"
      aria-label={modalAriaLabel}
      ouiaId={modalOuiaId}
      isOpen={isOpen}
      onClose={(event) => onCancel(event)}
    >
      <ModalHeader title={title} />
      <ModalBody>
        <TextInput
          value={value}
          type="text"
          ouiaId={inputOuiaId}
          onChange={(_event, value) => setValue(value)}
          aria-label={resolvedAriaLabel}
          validated={value?.trim().length === 0 && ValidatedOptions.error}
        />
        <FormHelperText>
          <HelperText id="helper-text2" aria-live="polite">
            {value?.trim().length === 0 && (
              <HelperTextItem variant="error">
                {intl.formatMessage(messages.nameCannotBeBlank)}
              </HelperTextItem>
            )}
          </HelperText>
        </FormHelperText>
      </ModalBody>
      <ModalFooter>
        <Button
          key="confirm"
          data-action="confirm"
          variant="primary"
          onClick={() => onSubmit?.(value?.trim())}
          ouiaId={confirmOuiaId}
          isDisabled={value === initialValue || value?.trim().length === 0}
        >
          {intl.formatMessage(messages.save)}
        </Button>
        <Button
          key="cancel"
          data-action="cancel"
          variant="link"
          onClick={onCancel}
          ouiaId={cancelOuiaId}
        >
          {intl.formatMessage(messages.cancel)}
        </Button>
      </ModalFooter>
    </Modal>
  );
};

TextInputModal.propTypes = {
  title: PropTypes.string,
  isOpen: PropTypes.bool,
  onCancel: PropTypes.func,
  onSubmit: PropTypes.func,
  ariaLabel: PropTypes.string,
  modalOuiaId: PropTypes.string,
  cancelOuiaId: PropTypes.string,
  confirmOuiaId: PropTypes.string,
  inputOuiaId: PropTypes.string,
  value: PropTypes.string,
};

export default TextInputModal;

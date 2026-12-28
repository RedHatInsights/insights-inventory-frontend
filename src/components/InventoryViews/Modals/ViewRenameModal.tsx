import { useIntl } from 'react-intl';
import { savedViewMessages } from '../messages';
import React, { useEffect, useState } from 'react';
import {
  Button,
  Form,
  FormGroup,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  TextInput,
} from '@patternfly/react-core';
import type { ViewOut } from '../../../api/inventoryViewsApi';
import { useUpdateViewMutation } from '../hooks/useUpdateViewMutation';
import { validateViewName } from '../hooks/useViewNameValidation';
import { ValidationErrorText } from './ValidationErrorText';

export interface ViewRenameModalProps {
  isOpen: boolean;
  onClose: () => void;
  viewId: string;
  currentName: string;
  viewsList: ViewOut[];
  onSuccess?: (viewId: string, viewName: string) => void;
}

const ViewRenameModal = ({
  isOpen,
  onClose,
  viewId,
  currentName,
  viewsList,
  onSuccess,
}: ViewRenameModalProps) => {
  const intl = useIntl();
  const [viewName, setViewName] = useState(currentName);
  const updateView = useUpdateViewMutation();
  const trimmedName = viewName.trim();
  const validation = validateViewName(viewsList, trimmedName, {
    excludeViewId: viewId,
  });

  useEffect(() => {
    setViewName(currentName);
  }, [currentName]);

  const isLoading = updateView.isPending;
  const isUnchanged = trimmedName === currentName.trim();
  const canSave = validation.isValid && !isLoading && !isUnchanged;

  const handleSave = () => {
    if (!canSave) {
      return;
    }

    updateView.mutate(
      {
        id: viewId,
        data: { name: trimmedName },
      },
      {
        onSuccess: (updatedView) => {
          onSuccess?.(updatedView.id, updatedView.name);
          handleClose();
        },
      },
    );
  };

  const handleClose = () => {
    setViewName(currentName);
    onClose();
  };

  return (
    <Modal
      variant="small"
      isOpen={isOpen}
      onClose={handleClose}
      aria-labelledby="rename-modal-title"
      ouiaId="inventory-rename-modal"
    >
      <ModalHeader
        title={intl.formatMessage(savedViewMessages.renameTitle)}
        labelId="rename-modal-title"
      />
      <ModalBody>
        <p>{intl.formatMessage(savedViewMessages.renameBody)}</p>
        <br />
        <Form>
          <FormGroup
            label={intl.formatMessage(savedViewMessages.viewName)}
            fieldId="view-name-input"
          >
            <TextInput
              id="view-name-input"
              type="text"
              value={viewName}
              onChange={(_event, value) => setViewName(value)}
              isDisabled={isLoading}
              validated={validation.validated}
              autoFocus
            />
            <ValidationErrorText error={validation.error} />
          </FormGroup>
        </Form>
      </ModalBody>
      <ModalFooter>
        <Button
          key="save"
          variant="primary"
          onClick={handleSave}
          isDisabled={!canSave}
          isLoading={isLoading}
        >
          {intl.formatMessage(savedViewMessages.save)}
        </Button>
        <Button key="cancel" variant="link" onClick={handleClose}>
          {intl.formatMessage(savedViewMessages.cancel)}
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default ViewRenameModal;

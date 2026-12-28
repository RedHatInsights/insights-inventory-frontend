import { useIntl } from 'react-intl';
import { savedViewMessages } from '../messages';
import React from 'react';
import {
  Button,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from '@patternfly/react-core';
import { useDeleteViewMutation } from '../hooks/useDeleteViewMutation';

export interface ViewDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  viewId: string;
  viewName: string;
  onSuccess?: (viewId: string) => void;
}

const ViewDeleteModal = ({
  isOpen,
  onClose,
  viewId,
  viewName,
  onSuccess,
}: ViewDeleteModalProps) => {
  const intl = useIntl();
  const deleteView = useDeleteViewMutation();

  const handleDelete = () => {
    deleteView.mutate(viewId, {
      onSuccess: () => {
        onSuccess?.(viewId);
        onClose();
      },
    });
  };

  const isLoading = deleteView.isPending;

  return (
    <Modal
      variant="small"
      isOpen={isOpen}
      onClose={onClose}
      aria-labelledby="delete-view-modal-title"
      ouiaId="inventory-delete-view-modal"
    >
      <ModalHeader
        title={intl.formatMessage(savedViewMessages.deleteTitle)}
        labelId="delete-view-modal-title"
        titleIconVariant="warning"
      />
      <ModalBody>
        <p>{intl.formatMessage(savedViewMessages.deleteBody, { viewName })}</p>
      </ModalBody>
      <ModalFooter>
        <Button
          key="delete"
          variant="danger"
          onClick={handleDelete}
          isDisabled={isLoading}
          isLoading={isLoading}
        >
          {intl.formatMessage(savedViewMessages.delete)}
        </Button>
        <Button key="cancel" variant="link" onClick={onClose}>
          {intl.formatMessage(savedViewMessages.cancel)}
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default ViewDeleteModal;

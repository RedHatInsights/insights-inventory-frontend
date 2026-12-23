import React from 'react';
import { defineMessages, useIntl } from 'react-intl';
import {
  Button,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from '@patternfly/react-core';
import InfoTable from '../GeneralInfo/InfoTable';

const messages = defineMessages({
  title: {
    id: 'inventory.system-details.modal.title',
    defaultMessage: 'System details',
  },
  close: {
    id: 'inventory.system-details.modal.close',
    defaultMessage: 'Close',
  },
});

export interface ModalData {
  cells: Array<{ title: string }>;
  rows: Array<Array<string | Record<string, unknown>>>;
  expandable: boolean;
  filters: Array<{
    index?: number;
    title?: string;
    type?: string;
    options?: Array<{ value?: React.ReactNode; label?: React.ReactNode }>;
  }>;
  content?: React.ReactNode;
}

export interface SystemDetailsModalProps {
  isModalOpen: boolean;
  modalTitle?: string;
  modalVariant?: 'small' | 'medium' | 'large';
  modalData: ModalData;
  onSort?: () => void;
  handleModalToggle: () => void;
}

/**
 * Shared modal component for displaying system details information in a table format.
 * Used by both Overview and Details tabs to show expandable data like CPU flags,
 * network interfaces, OS packages, etc.
 */
const SystemDetailsModal = ({
  isModalOpen,
  modalTitle,
  modalVariant,
  modalData,
  onSort,
  handleModalToggle,
}: SystemDetailsModalProps) => {
  const intl = useIntl();
  return (
    <Modal
      aria-labelledby="system-details-modal-title"
      isOpen={isModalOpen}
      onClose={() => handleModalToggle()}
      className="ins-c-inventory__detail--dialog"
      variant={modalVariant}
    >
      <ModalHeader
        title={
          <span id="system-details-modal-title">
            {modalTitle || intl.formatMessage(messages.title)}
          </span>
        }
      />
      <ModalBody>
        {modalData.content ?? (
          <InfoTable
            cells={modalData.cells as []}
            rows={modalData.rows as []}
            expandable={modalData.expandable}
            onSort={onSort as undefined}
            filters={modalData.filters as []}
          />
        )}
      </ModalBody>
      <ModalFooter>
        <Button
          variant="primary"
          onClick={() => handleModalToggle()}
          data-testid="primary-close"
        >
          {intl.formatMessage(messages.close)}
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default SystemDetailsModal;

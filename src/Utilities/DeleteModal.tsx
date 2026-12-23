import React from 'react';
import { defineMessages, useIntl } from 'react-intl';
import {
  Button,
  ClipboardCopy,
  Flex,
  FlexItem,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Split,
  SplitItem,
  Stack,
  StackItem,
} from '@patternfly/react-core';
import { System } from '../components/InventoryViews/hostsQueryOptions';
import { commonMessages } from '../i18n/commonMessages';

const messages = defineMessages({
  title: {
    id: 'inventory.delete-modal.title',
    defaultMessage:
      'Delete {count, plural, one {system} other {systems}} from inventory?',
  },
  systemCount: {
    id: 'inventory.delete-modal.system-count',
    defaultMessage: '{count} systems',
  },
  description: {
    id: 'inventory.delete-modal.description',
    defaultMessage:
      '{systemName} will be removed from all {host} applications and services. You need to re-register the {count, plural, one {system} other {systems}} to add it back to your inventory.',
  },
  disableUpload: {
    id: 'inventory.delete-modal.disable-upload',
    defaultMessage:
      'To disable the daily upload for {count, plural, one {this system} other {these systems}}, use the following command:',
  },
  delete: {
    id: 'inventory.delete-modal.delete',
    defaultMessage: 'Delete',
  },
  cancel: {
    id: 'inventory.delete-modal.cancel',
    defaultMessage: 'Cancel',
  },
});

export interface DeleteModalProps {
  handleModalToggle?: (open: boolean) => void;
  isModalOpen?: boolean;
  currentSystems?: System | System[];
  onConfirm?: () => void;
}

const DeleteModal = ({
  handleModalToggle = () => undefined,
  isModalOpen = false,
  currentSystems,
  onConfirm = () => undefined,
}: DeleteModalProps) => {
  const intl = useIntl();
  const systems = Array.isArray(currentSystems)
    ? currentSystems
    : currentSystems
      ? [currentSystems]
      : [];
  const count = systems.length;
  const systemToRemove =
    count > 1
      ? intl.formatMessage(messages.systemCount, { count })
      : systems[0]?.display_name;

  return (
    <Modal
      variant="small"
      className="ins-c-inventory__table--remove sentry-mask data-hj-suppress"
      ouiaId="inventory-delete-modal"
      isOpen={isModalOpen}
      onClose={() => handleModalToggle(false)}
    >
      <ModalHeader
        title={intl.formatMessage(messages.title, { count })}
        titleIconVariant="warning"
      />
      <ModalBody>
        <Split hasGutter>
          <SplitItem isFilled>
            <Stack hasGutter>
              <StackItem>
                {intl.formatMessage(messages.description, {
                  systemName: systemToRemove,
                  host: window.location.host,
                  count,
                })}
              </StackItem>
              <StackItem>
                {intl.formatMessage(messages.disableUpload, { count })}
              </StackItem>
              <StackItem>
                <ClipboardCopy
                  isReadOnly
                  isCode
                  copyAriaLabel={intl.formatMessage(
                    commonMessages.copyToClipboard,
                  )}
                  hoverTip={intl.formatMessage(commonMessages.copyToClipboard)}
                  clickTip={intl.formatMessage(
                    commonMessages.copiedToClipboard,
                  )}
                >
                  insights-client --unregister
                </ClipboardCopy>
              </StackItem>
            </Stack>
          </SplitItem>
        </Split>
      </ModalBody>
      <ModalFooter>
        <Flex>
          <FlexItem>
            <Button
              variant="danger"
              ouiaId="confirm-inventory-delete"
              data-testid="confirm-inventory-delete"
              onClick={onConfirm}
            >
              {intl.formatMessage(messages.delete)}
            </Button>
          </FlexItem>
          <FlexItem>
            <Button
              variant="link"
              ouiaId="cancel-inventory-delete"
              onClick={() => handleModalToggle(false)}
            >
              {intl.formatMessage(messages.cancel)}
            </Button>
          </FlexItem>
        </Flex>
      </ModalFooter>
    </Modal>
  );
};

export default DeleteModal;

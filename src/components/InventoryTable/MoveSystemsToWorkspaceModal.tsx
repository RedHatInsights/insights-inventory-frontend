import React, { useMemo, useRef, useState } from 'react';
import { useIntl } from 'react-intl';
import {
  Alert,
  Button,
  DescriptionList,
  DescriptionListGroup,
  DescriptionListTerm,
  DescriptionListDescription,
  Form,
  FormGroup,
  FormGroupLabelHelp,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Popover,
} from '@patternfly/react-core';
import { WorkspaceSelectorField } from './WorkspaceSelectorField';
import { useAddNotification } from '@redhat-cloud-services/frontend-components-notifications/hooks';
import { addHostListToGroup } from '../../api/hostInventoryApi';
import InfoTable from '../GeneralInfo/InfoTable/InfoTable';
import './MoveSystemsToWorkspaceModal.scss';
import { workspaceMessages } from '../InventoryGroups/messages';

/** Minimal system shape used when moving systems to a workspace (group) */
export interface SystemForWorkspace {
  id: string;
  display_name?: string;
  groups?: { id: string; name: string }[];
}

export interface MoveSystemsToWorkspaceModalProps {
  isModalOpen: boolean;
  setIsModalOpen: (open: boolean) => void;
  /** The system or systems to move to a workspace. */
  modalState: SystemForWorkspace[] | SystemForWorkspace;
  /** Refreshes inventory data after a successful move. */
  reloadData: () => void | Promise<void>;
}

/**
 * Integrates the federated WorkspaceSelector from insights-rbac-ui (PR 2097).
 * The RBAC app exposes ./modules/WorkspaceSelector; the platform/chrome
 * must provide the "rbac" scope at runtime.
 */
const MoveSystemsToWorkspaceModal = ({
  isModalOpen,
  setIsModalOpen,
  modalState,
  reloadData,
}: MoveSystemsToWorkspaceModalProps) => {
  const intl = useIntl();
  const labelHelpRef = useRef<HTMLDivElement>(null);
  const [selectedWorkspace, setSelectedWorkspace] = useState<{
    workspace?: { id: string; name: string };
  } | null>(null);

  const addNotification = useAddNotification();

  const systems = Array.isArray(modalState)
    ? modalState
    : modalState != null
      ? [modalState]
      : [];

  const handleMove = async () => {
    if (!selectedWorkspace?.workspace?.id || !systems.length) return;
    const workspaceId = selectedWorkspace.workspace.id;
    const workspaceName = selectedWorkspace.workspace.name ?? workspaceId;
    const hostIds = systems.map((s) => s.id);
    try {
      await addHostListToGroup({ groupId: workspaceId, requestBody: hostIds });
      const workspaceDetailUrl = `/iam/user-access/workspaces/detail/${workspaceId}`;
      addNotification({
        variant: 'success',
        title:
          systems.length === 1
            ? intl.formatMessage(workspaceMessages.moveSuccessOne, {
                systemName: systems[0].display_name ?? systems[0].id,
              })
            : intl.formatMessage(workspaceMessages.moveSuccessMany),
        description: (
          <>
            <a href={workspaceDetailUrl}>
              {intl.formatMessage(workspaceMessages.moveViewWorkspace)}
            </a>
          </>
        ),
      });
      void reloadData?.();
      setIsModalOpen(false);
      setSelectedWorkspace(null);
    } catch (err) {
      const message =
        err && typeof err === 'object' && 'Title' in err
          ? (err as { Title: string }).Title
          : intl.formatMessage(
              systems.length === 1
                ? workspaceMessages.moveErrorOne
                : workspaceMessages.moveErrorMany,
              systems.length === 1
                ? {
                    systemName: systems[0].display_name ?? systems[0].id,
                    workspaceName,
                  }
                : { workspaceName },
            );
      addNotification({
        variant: 'danger',
        title: intl.formatMessage(workspaceMessages.error),
        description: message,
      });
    }
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setSelectedWorkspace(null);
  };

  const newWorkspaceName =
    selectedWorkspace?.workspace?.name ?? selectedWorkspace?.workspace?.id;
  const isSingleSystem = systems.length === 1;
  const uniqueCurrentWorkspaces = [
    ...new Set(
      systems
        .map((s) => s.groups?.[0]?.name)
        .filter((n): n is string => Boolean(n)),
    ),
  ];
  const fromWorkspaceText =
    uniqueCurrentWorkspaces.length === 1
      ? uniqueCurrentWorkspaces[0]
      : intl.formatMessage(workspaceMessages.moveMultipleWorkspaces);

  const isMultiSystem = systems.length > 1;

  const systemsTableCells = useMemo(
    () => [
      { title: intl.formatMessage(workspaceMessages.moveSystemName) },
      { title: intl.formatMessage(workspaceMessages.moveCurrentWorkspace) },
    ],
    [intl],
  );
  const systemsTableRows = useMemo(() => {
    const sys = Array.isArray(modalState)
      ? modalState
      : modalState != null
        ? [modalState]
        : [];
    return sys.map((s: SystemForWorkspace) => [
      s.display_name ?? s.id,
      s.groups?.[0]?.name ?? '—',
    ]);
  }, [modalState]);

  return (
    <Modal
      className="move-systems-to-workspace-modal"
      maxWidth="800px"
      width="50%"
      isOpen={isModalOpen}
      onClose={handleClose}
      appendTo={() =>
        document.querySelector<HTMLElement>('.inventory') || document.body
      }
    >
      <ModalHeader
        title={intl.formatMessage(
          systems.length === 1
            ? workspaceMessages.moveTitleOne
            : workspaceMessages.moveTitleMany,
        )}
      />
      <ModalBody>
        <div className="move-systems-to-workspace-modal__scroll-content">
          <div style={{ marginBottom: '1rem' }}>
            {intl.formatMessage(workspaceMessages.moveWarning)}
          </div>
          {isMultiSystem ? (
            <div
              style={{
                maxHeight: '40vh',
                overflow: 'auto',
                marginBottom: '1rem',
              }}
            >
              <InfoTable
                cells={systemsTableCells as never[]}
                rows={systemsTableRows as never[]}
                expandable={false}
                showPagination={false}
              />
            </div>
          ) : (
            <>
              <DescriptionList columnModifier={{ default: '2Col' }}>
                <DescriptionListGroup>
                  <DescriptionListTerm>
                    {intl.formatMessage(workspaceMessages.moveSystemName)}
                  </DescriptionListTerm>
                  <DescriptionListDescription>
                    {systems.length > 0 &&
                      (systems[0].display_name ?? systems[0].id)}
                  </DescriptionListDescription>
                </DescriptionListGroup>
                <DescriptionListGroup>
                  <DescriptionListTerm>
                    {intl.formatMessage(workspaceMessages.moveCurrentWorkspace)}
                  </DescriptionListTerm>
                  <DescriptionListDescription>
                    {systems.length > 0
                      ? (systems[0].groups?.[0]?.name ?? '—')
                      : null}
                  </DescriptionListDescription>
                </DescriptionListGroup>
              </DescriptionList>
              <br />
            </>
          )}
        </div>
        <Form>
          <FormGroup
            label={intl.formatMessage(
              workspaceMessages.moveDestinationWorkspace,
            )}
            labelHelp={
              <Popover
                triggerRef={labelHelpRef}
                showClose={false}
                bodyContent={
                  <div>
                    {intl.formatMessage(workspaceMessages.moveSelectorInfo)}
                  </div>
                }
              >
                <FormGroupLabelHelp
                  ref={labelHelpRef}
                  aria-label={intl.formatMessage(
                    workspaceMessages.moveSelectorInfoAriaLabel,
                  )}
                />
              </Popover>
            }
            isRequired
            fieldId="simple-form-name-01"
          >
            <WorkspaceSelectorField
              onSelect={(item) => setSelectedWorkspace(item)}
            />
          </FormGroup>
        </Form>
        <br />
        {!selectedWorkspace?.workspace ? (
          <div>
            {intl.formatMessage(workspaceMessages.moveNoWorkspacePrompt, {
              createLink: (
                <a href="/iam/user-access/workspaces/create-workspace">
                  {intl.formatMessage(workspaceMessages.moveCreateLink)}
                </a>
              ),
            })}
          </div>
        ) : (
          <Alert
            variant="info"
            title={
              isSingleSystem
                ? systems[0].groups?.[0]?.name
                  ? intl.formatMessage(
                      workspaceMessages.moveAlertSingleWithWorkspace,
                      {
                        systemName: (
                          <strong>
                            {systems[0].display_name ?? systems[0].id}
                          </strong>
                        ),
                        currentWorkspace: (
                          <strong>{systems[0].groups?.[0]?.name}</strong>
                        ),
                        destinationWorkspace: (
                          <strong>{newWorkspaceName}</strong>
                        ),
                      },
                    )
                  : intl.formatMessage(
                      workspaceMessages.moveAlertSingleWithoutWorkspace,
                      {
                        systemName: (
                          <strong>
                            {systems[0].display_name ?? systems[0].id}
                          </strong>
                        ),
                        destinationWorkspace: (
                          <strong>{newWorkspaceName}</strong>
                        ),
                      },
                    )
                : intl.formatMessage(workspaceMessages.moveAlertMany, {
                    currentWorkspace: <strong>{fromWorkspaceText}</strong>,
                    destinationWorkspace: <strong>{newWorkspaceName}</strong>,
                  })
            }
            ouiaId="MoveSystemsAlert"
          />
        )}
      </ModalBody>
      <ModalFooter>
        <Button
          variant="primary"
          onClick={handleMove}
          isDisabled={!selectedWorkspace?.workspace?.id}
        >
          {intl.formatMessage(workspaceMessages.moveAction)}
        </Button>
        <Button variant="link" onClick={handleClose}>
          {intl.formatMessage(workspaceMessages.cancel)}
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default MoveSystemsToWorkspaceModal;

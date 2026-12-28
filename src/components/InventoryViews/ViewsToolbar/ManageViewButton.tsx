import { useIntl } from 'react-intl';
import { savedViewMessages } from '../messages';
import React, { useState } from 'react';
import {
  Dropdown,
  DropdownItem,
  DropdownList,
  MenuToggle,
  MenuToggleAction,
  MenuToggleElement,
} from '@patternfly/react-core';

export interface ManageViewButtonProps {
  currentViewId?: string | null;
  isSystemView?: boolean;
  isViewDirty?: boolean;
  isSaving?: boolean;
  isOwner?: boolean;
  isDefaultView?: boolean;
  isSettingDefault?: boolean;
  onSaveAs: () => void;
  onRename: () => void;
  onDelete: () => void;
  onSave?: () => void;
  onSetDefault?: () => void;
}

export interface PrimaryAction {
  label: typeof savedViewMessages.save | typeof savedViewMessages.saveAs;
  onClick?: () => void;
}

export const getPrimaryAction = (
  isViewDirty: boolean,
  isSystemView: boolean,
  isOwner: boolean,
  onSave?: () => void,
  onSaveAs?: () => void,
): PrimaryAction | null => {
  if (!isViewDirty) return null;
  if (isSystemView || !isOwner)
    return { label: savedViewMessages.saveAs, onClick: onSaveAs };
  return { label: savedViewMessages.save, onClick: onSave };
};

export const ManageViewButton = ({
  currentViewId,
  isSystemView = true,
  isViewDirty = false,
  isSaving = false,
  isOwner = false,
  isDefaultView = false,
  isSettingDefault = false,
  onSaveAs,
  onRename,
  onDelete,
  onSave,
  onSetDefault,
}: ManageViewButtonProps) => {
  const intl = useIntl();
  const [isOpen, setIsOpen] = useState(false);

  const onToggle = () => {
    setIsOpen((prev) => !prev);
  };

  const onSelect = () => {
    setIsOpen(false);
  };

  const primaryAction = getPrimaryAction(
    isViewDirty,
    isSystemView,
    isOwner,
    onSave,
    onSaveAs,
  );

  return (
    <Dropdown
      isOpen={isOpen}
      onSelect={onSelect}
      onOpenChange={(isOpen: boolean) => setIsOpen(isOpen)}
      toggle={(toggleRef: React.Ref<MenuToggleElement>) =>
        primaryAction ? (
          <MenuToggle
            variant="primary"
            ref={toggleRef}
            onClick={onToggle}
            isExpanded={isOpen}
            isDisabled={isSaving}
            aria-label={intl.formatMessage(savedViewMessages.manageActions)}
            data-testid="manage-view-toggle"
            splitButtonItems={[
              <MenuToggleAction
                key="primary-action"
                isDisabled={isSaving}
                // Stop the click from bubbling into the split button's toggle /
                // dropdown so the primary action can never open the menu.
                onClick={(event) => {
                  event.stopPropagation();
                  primaryAction.onClick?.();
                }}
              >
                {intl.formatMessage(primaryAction.label)}
              </MenuToggleAction>,
            ]}
          />
        ) : (
          <MenuToggle
            variant="secondary"
            ref={toggleRef}
            onClick={onToggle}
            isExpanded={isOpen}
            aria-label={intl.formatMessage(savedViewMessages.manageActions)}
            data-testid="manage-view-toggle"
            splitButtonItems={[
              <MenuToggleAction key="manage-view" onClick={onToggle}>
                {intl.formatMessage(savedViewMessages.manage)}
              </MenuToggleAction>,
            ]}
          />
        )
      }
    >
      <DropdownList>
        <DropdownItem key="save-as" onClick={onSaveAs}>
          {intl.formatMessage(savedViewMessages.saveAs)}
        </DropdownItem>
        <DropdownItem
          key="save"
          onClick={onSave}
          isDisabled={!isViewDirty || isSystemView || !isOwner || isSaving}
        >
          {intl.formatMessage(savedViewMessages.save)}
        </DropdownItem>
        <DropdownItem
          key="set-default"
          onClick={onSetDefault}
          isDisabled={isDefaultView || isSettingDefault}
          {...(isDefaultView && {
            tooltipProps: {
              content: intl.formatMessage(savedViewMessages.alreadyDefault),
            },
          })}
        >
          {intl.formatMessage(savedViewMessages.setDefault)}
        </DropdownItem>
        <DropdownItem key="rename" onClick={onRename} isDisabled={isSystemView}>
          {intl.formatMessage(savedViewMessages.rename)}
        </DropdownItem>
        <DropdownItem key="delete" onClick={onDelete} isDisabled={isSystemView}>
          {intl.formatMessage(savedViewMessages.delete)}
        </DropdownItem>
      </DropdownList>
    </Dropdown>
  );
};

export default ManageViewButton;

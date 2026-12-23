import React, { Fragment, useState } from 'react';
import { defineMessages, useIntl } from 'react-intl';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { DeleteModal, TagWithDialog, TagsModal } from '../../Utilities/index';
import {
  Skeleton,
  SkeletonSize,
} from '@redhat-cloud-services/frontend-components/Skeleton';
import {
  Button,
  Dropdown,
  DropdownItem,
  DropdownList,
  Flex,
  FlexItem,
  MenuToggle,
  Split,
  SplitItem,
  Title,
} from '@patternfly/react-core';
import { useDispatch } from 'react-redux';
import { toggleDrawer } from '../../store/actions';
import NoAccessTooltipWrap from '../NoAccessTooltipWrap';
import useInsightsNavigate from '@redhat-cloud-services/frontend-components-utilities/useInsightsNavigate';

const messages = defineMessages({
  viewSystem: {
    id: 'inventory.system-details.actions.view-system',
    defaultMessage: 'View system in Inventory',
  },
  delete: {
    id: 'inventory.system-details.actions.delete',
    defaultMessage: 'Delete',
  },
  actions: {
    id: 'inventory.system-details.actions.menu',
    defaultMessage: 'Actions',
  },
  showMoreInformation: {
    id: 'inventory.system-details.actions.show-more-information',
    defaultMessage: 'Show more information',
  },
  deletePermission: {
    id: 'inventory.system-details.actions.delete-permission',
    defaultMessage:
      'You do not have the necessary permissions to modify this host. Contact your organization administrator.',
  },
  deleteInitiated: {
    id: 'inventory.system-details.actions.delete-initiated',
    defaultMessage: 'Delete operation initiated',
  },
  deleteStarted: {
    id: 'inventory.system-details.actions.delete-started',
    defaultMessage: 'Removal of {displayName} started.',
  },
});

/**
 * Top inventory bar with title, buttons (namely remove from inventory and inventory detail button) and actions.
 * Remove from inventory button requires remove modal, which is included at bottom of this component.
 *  @param   {object}            props                     namely entity and if entity is loaded.
 *  @param   {object}            props.entity              entity object
 *  @param   {boolean}           props.loaded              if entity is loaded
 *  @param   {Array}             props.actions             actions array for the top bar
 *  @param   {boolean}           props.hideInvLink         if hide inv link is true
 *  @param   {Function}          props.deleteEntity        delete entity function
 *  @param   {Function}          props.addNotification     add notification function
 *  @param   {Function}          props.onBackToListClick   on back to list click function
 *  @param   {boolean}           props.showDelete          if show delete is true
 *  @param   {boolean}           props.isInventoryApp      if true, the Delete button is rendered.
 *                                                         Systems may only be deleted in the inventory app,
 *                                                         so federated consumers never render it.
 *  @param   {boolean}           props.showInventoryDrawer if show inventory drawer is true
 *  @param   {React.elementType} props.TitleWrapper        title wrapper element
 *  @param   {React.elementType} props.TagsWrapper         tags wrapper element
 *  @param   {React.elementType} props.DeleteWrapper       delete wrapper element
 *  @param   {React.elementType} props.ActionsWrapper      actions wrapper element
 *  @param   {boolean}           props.showTags            if show tags is true
 *  @returns {React.ReactNode}                             the top bar component
 */
const TopBar = ({
  entity,
  loaded = false,
  actions = [],
  deleteEntity = () => undefined,
  addNotification = () => undefined,
  hideInvLink,
  onBackToListClick,
  showDelete = false,
  isInventoryApp = false,
  showInventoryDrawer = false,
  TitleWrapper = Fragment,
  TagsWrapper = Fragment,
  DeleteWrapper = Fragment,
  ActionsWrapper = Fragment,
  showTags,
}) => {
  const intl = useIntl();
  const dispatch = useDispatch();
  const navigate = useInsightsNavigate('inventory');
  const navigateWithinInventory = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const inventoryActions = [
    ...(hideInvLink
      ? []
      : [
          {
            title: intl.formatMessage(messages.viewSystem),
            onClick: () => navigate(`/${entity?.id}`),
          },
        ]),
    ...(actions || []),
  ];

  return (
    <Split className="ins-c-inventory__detail--header">
      <SplitItem isFilled>
        {loaded ? (
          <Flex>
            <FlexItem>
              <TitleWrapper>
                <Title
                  headingLevel="h1"
                  size="2xl"
                  className="sentry-mask data-hj-suppress"
                >
                  {entity && entity.display_name}
                </Title>
              </TitleWrapper>
            </FlexItem>
            {showTags && (
              <FlexItem>
                <TagsWrapper>
                  <TagWithDialog
                    count={entity && entity.tags && entity.tags.length}
                    systemId={entity && entity.id}
                  />
                  <TagsModal entity={entity} />
                </TagsWrapper>
              </FlexItem>
            )}
          </Flex>
        ) : (
          <Skeleton size={SkeletonSize.md} />
        )}
      </SplitItem>
      {
        <SplitItem>
          {loaded ? (
            <Flex>
              {isInventoryApp && (
                <FlexItem>
                  <DeleteWrapper>
                    <NoAccessTooltipWrap
                      isEnabled={showDelete}
                      tooltipContent={intl.formatMessage(
                        messages.deletePermission,
                      )}
                    >
                      <Button
                        onClick={
                          showDelete ? () => setIsModalOpen(true) : undefined
                        }
                        variant="secondary"
                        {...(!showDelete ? { isAriaDisabled: true } : {})}
                      >
                        {intl.formatMessage(messages.delete)}
                      </Button>
                    </NoAccessTooltipWrap>
                  </DeleteWrapper>
                </FlexItem>
              )}
              {inventoryActions?.length > 0 && (
                <FlexItem>
                  <ActionsWrapper>
                    <Dropdown
                      isOpen={isOpen}
                      onOpenChange={(isOpen) => setIsOpen(isOpen)}
                      toggle={(toggleRef) => (
                        <MenuToggle
                          ref={toggleRef}
                          onClick={() => setIsOpen(!isOpen)}
                          isExpanded={isOpen}
                        >
                          {intl.formatMessage(messages.actions)}
                        </MenuToggle>
                      )}
                      popperProps={{
                        position: 'right',
                      }}
                    >
                      <DropdownList>
                        {inventoryActions.map(({ title, ...action }, key) => (
                          <DropdownItem
                            key={key}
                            onClick={(event) =>
                              action.onClick(event, action, action.key || key)
                            }
                            {...action}
                          >
                            {title}
                          </DropdownItem>
                        ))}
                      </DropdownList>
                    </Dropdown>
                  </ActionsWrapper>
                </FlexItem>
              )}
              <FlexItem>
                {showInventoryDrawer && (
                  <Button onClick={() => dispatch(toggleDrawer(true))}>
                    {intl.formatMessage(messages.showMoreInformation)}
                  </Button>
                )}
              </FlexItem>
            </Flex>
          ) : (
            <Skeleton size={SkeletonSize.lg} />
          )}
        </SplitItem>
      }
      {isModalOpen && (
        <DeleteModal
          className="sentry-mask data-hj-suppress"
          handleModalToggle={() => setIsModalOpen(!isModalOpen)}
          isModalOpen={isModalOpen}
          currentSystems={entity}
          onConfirm={() => {
            const deletePath = window.location.pathname;
            const handleDeleteSuccess = () => {
              if (window.location.pathname !== deletePath) {
                return;
              }

              if (onBackToListClick) {
                onBackToListClick();
              } else if (window.history.state?.idx > 0) {
                navigateWithinInventory(-1);
              } else {
                navigate('/');
              }
            };
            addNotification({
              id: 'remove-initiated',
              variant: 'info',
              title: intl.formatMessage(messages.deleteInitiated),
              description: intl.formatMessage(messages.deleteStarted, {
                displayName: entity.display_name,
              }),
              dismissable: true,
            });
            deleteEntity([entity.id], entity.display_name, handleDeleteSuccess);
            setIsModalOpen(false);
          }}
        />
      )}
    </Split>
  );
};

TopBar.propTypes = {
  entity: PropTypes.object,
  loaded: PropTypes.bool,
  showDelete: PropTypes.bool,
  isInventoryApp: PropTypes.bool,
  hideInvLink: PropTypes.bool,
  showInventoryDrawer: PropTypes.bool,
  showTags: PropTypes.bool,
  actions: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string,
      title: PropTypes.node,
      onClick: PropTypes.func,
    }),
  ),
  deleteEntity: PropTypes.func,
  addNotification: PropTypes.func,
  onBackToListClick: PropTypes.func,
  TitleWrapper: PropTypes.elementType,
  TagsWrapper: PropTypes.elementType,
  DeleteWrapper: PropTypes.elementType,
  ActionsWrapper: PropTypes.elementType,
};

export default TopBar;

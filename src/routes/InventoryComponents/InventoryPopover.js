import React from 'react';
import { Button, Flex, Popover, Content, Title } from '@patternfly/react-core';
import {
  ExternalLinkAltIcon,
  OutlinedQuestionCircleIcon,
} from '@patternfly/react-icons';
import { useLightspeedFeatureFlag } from '../../Utilities/hooks/useLightspeedFeatureFlag';
import { FormattedMessage, useIntl } from 'react-intl';

export const InventoryPopover = () => {
  const platformName = useLightspeedFeatureFlag();
  const intl = useIntl();
  return (
    <Popover
      aria-label={intl.formatMessage({
        id: 'inventory.about.popover-label',
        defaultMessage: 'Inventory popover',
      })}
      headerContent={
        <Title headingLevel="h4">
          <FormattedMessage
            id="inventory.about.title"
            defaultMessage="About inventory"
          />
        </Title>
      }
      position="right"
      maxWidth="650px"
      bodyContent={
        <Content>
          <Flex direction={{ default: 'column' }}>
            <Content component="p">
              <FormattedMessage
                id="inventory.about.introduction"
                defaultMessage="Inventory offers a centralized, detailed overview of all systems within your organization, enabling tracking and management of your infrastructure."
              />
            </Content>
            <Content component="p">
              <FormattedMessage
                id="inventory.about.registration"
                defaultMessage="To appear in Inventory, systems must first be registered with Red Hat. You can register systems using several methods, including the Red Hat Insights client, Red Hat Satellite, or Red Hat Subscription Manager (RHSM)."
              />
            </Content>
            <Content component="p">
              <FormattedMessage
                id="inventory.about.staleness"
                defaultMessage="As a systems administrator, you have the flexibility to define when systems are marked as stale, and set the duration for system inactivity before they are automatically removed from the inventory."
              />
            </Content>
            <Content component="p">
              <FormattedMessage
                id="inventory.about.notifications"
                defaultMessage="To stay informed about changes in your inventory, you can configure notifications for inventory events."
              />
            </Content>
            <span>
              <a
                href={
                  'https://docs.redhat.com/en/documentation/red_hat_lightspeed/1-latest/html/viewing_and_managing_system_inventory/index'
                }
                target="_blank"
                rel="noreferrer"
              >
                <FormattedMessage
                  id="inventory.about.viewing-guide-link"
                  defaultMessage="Viewing and managing system inventory"
                />
                <ExternalLinkAltIcon className="pf-v6-u-ml-xs" />
              </a>
            </span>

            <span>
              <a
                href={
                  'https://docs.redhat.com/en/documentation/red_hat_lightspeed/1-latest/html-single/client_configuration_guide_for_red_hat_lightspeed/index'
                }
                target="_blank"
                rel="noreferrer"
              >
                <FormattedMessage
                  id="inventory.about.client-guide-link"
                  defaultMessage="Client configuration guide for Red Hat {platformName}"
                  values={{ platformName }}
                />
                <ExternalLinkAltIcon className="pf-v6-u-ml-xs" />
              </a>
            </span>

            <span>
              <a
                href={
                  'https://docs.redhat.com/en/documentation/red_hat_lightspeed/1-latest/html-single/viewing_and_managing_system_inventory/index#systems-lifecycle_user-access'
                }
                target="_blank"
                rel="noreferrer"
              >
                <FormattedMessage
                  id="inventory.about.staleness-guide-link"
                  defaultMessage="Managing system staleness and deletion"
                />
                <ExternalLinkAltIcon className="pf-v6-u-ml-xs" />
              </a>
            </span>

            <span>
              <a
                href={
                  'https://docs.redhat.com/en/documentation/red_hat_lightspeed/1-latest/html/viewing_and_managing_system_inventory/configuring-inventory-events'
                }
                target="_blank"
                rel="noreferrer"
              >
                <FormattedMessage
                  id="inventory.about.notifications-guide-link"
                  defaultMessage="Configuring notifications for inventory events"
                />
                <ExternalLinkAltIcon className="pf-v6-u-ml-xs" />
              </a>
            </span>
          </Flex>
        </Content>
      }
    >
      <Button
        icon={<OutlinedQuestionCircleIcon />}
        variant="plain"
        aria-label={intl.formatMessage({
          id: 'inventory.about.open-button-label',
          defaultMessage: 'Open Inventory systems popover',
        })}
        ouiaId="AboutInventorySystemsPopover"
      />
    </Popover>
  );
};

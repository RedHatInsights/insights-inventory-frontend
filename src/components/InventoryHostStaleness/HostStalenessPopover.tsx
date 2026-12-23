import React from 'react';
import { useIntl } from 'react-intl';
import { Button, Flex, Popover, Title } from '@patternfly/react-core';
import {
  ExternalLinkAltIcon,
  OutlinedQuestionCircleIcon,
} from '@patternfly/react-icons';
import { STALENESS_MESSAGES } from '../../Utilities/staleness';

export const HostStalenessPopover = () => {
  const intl = useIntl();

  return (
    <Popover
      aria-label={intl.formatMessage({
        id: 'inventory.staleness.popover.aria-label',
        defaultMessage: 'Organization level popover',
      })}
      headerContent={
        <Title headingLevel="h4">
          {intl.formatMessage({
            id: 'inventory.staleness.popover.title',
            defaultMessage: 'About system staleness and deletion',
          })}
        </Title>
      }
      hasAutoWidth
      position="top"
      bodyContent={
        <Flex direction={{ default: 'column' }}>
          <p className="pf-v6-u-font-size-sm">
            {intl.formatMessage({
              id: 'inventory.staleness.popover.introduction',
              defaultMessage:
                'Configure how long systems can go without checking in before they are flagged or removed from your inventory. These settings apply to all systems in your organization.',
            })}
          </p>
          <div>
            <span className="pf-v6-u-font-size-sm">
              {intl.formatMessage({
                id: 'inventory.staleness.popover.lifecycle-states',
                defaultMessage: 'System lifecycle states',
              })}
            </span>
            <ul className="pf-v6-u-mt-xs pf-v6-u-pl-lg pf-v6-u-font-size-sm">
              <li>
                <strong>
                  {intl.formatMessage(STALENESS_MESSAGES.fresh.status)}:
                </strong>{' '}
                {intl.formatMessage(STALENESS_MESSAGES.fresh.description)}
              </li>
              <li>
                <strong>
                  {intl.formatMessage(STALENESS_MESSAGES.stale.status)}:
                </strong>{' '}
                {intl.formatMessage(STALENESS_MESSAGES.stale.description)}
              </li>
              <li>
                <strong>
                  {intl.formatMessage(STALENESS_MESSAGES.staleWarning.status)}:
                </strong>{' '}
                {intl.formatMessage(
                  STALENESS_MESSAGES.staleWarning.description,
                )}
              </li>
            </ul>
          </div>
          <Flex
            direction={{ default: 'column' }}
            spaceItems={{ default: 'spaceItemsNone' }}
          >
            <span className="pf-v6-u-font-size-sm">
              {intl.formatMessage({
                id: 'inventory.staleness.popover.default-settings',
                defaultMessage: 'Default settings:',
              })}
            </span>
            <span className="pf-v6-u-font-size-sm">
              {intl.formatMessage({
                id: 'inventory.staleness.popover.default-stale',
                defaultMessage:
                  '- Systems are marked as stale after 1 day since last check-in.',
              })}
            </span>
            <span className="pf-v6-u-font-size-sm">
              {intl.formatMessage({
                id: 'inventory.staleness.popover.default-stale-warning',
                defaultMessage:
                  '- Systems are marked as stale warning after 7 days since last check-in.',
              })}
            </span>
            <span className="pf-v6-u-font-size-sm">
              {intl.formatMessage({
                id: 'inventory.staleness.popover.default-deletion',
                defaultMessage:
                  '- Systems are deleted after 30 days since last check-in.',
              })}
            </span>
          </Flex>
          <span>
            <a
              href={
                'https://docs.redhat.com/en/documentation/red_hat_lightspeed/1-latest/html-single/viewing_and_managing_system_inventory/index#systems-lifecycle_user-access'
              }
              target="_blank"
              rel="noopener noreferrer"
            >
              {intl.formatMessage({
                id: 'inventory.staleness.popover.documentation-link',
                defaultMessage: 'Managing system staleness and deletion',
              })}
              <ExternalLinkAltIcon
                aria-hidden="true"
                className="pf-v6-u-ml-xs"
              />
            </a>
          </span>
        </Flex>
      }
    >
      <Button
        icon={<OutlinedQuestionCircleIcon />}
        className="pf-v6-u-ml-sm"
        variant="plain"
        aria-label={intl.formatMessage({
          id: 'inventory.staleness.popover.aria-label',
          defaultMessage: 'Organization level popover',
        })}
        style={{ padding: 0 }}
      />
    </Popover>
  );
};

export default HostStalenessPopover;

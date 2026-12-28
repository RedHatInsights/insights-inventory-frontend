import {
  Button,
  Popover,
  Content,
  ContentVariants,
  Title,
} from '@patternfly/react-core';
import {
  OutlinedQuestionCircleIcon,
  ExternalLinkAltIcon,
} from '@patternfly/react-icons';
import React from 'react';
import { useIntl } from 'react-intl';
import { workspaceMessages } from '../messages';

const InventoryGroupsPopover = () => {
  const intl = useIntl();

  return (
    <Popover
      aria-label={intl.formatMessage(workspaceMessages.aboutAriaLabel)}
      headerContent={
        <Title headingLevel="h4">
          {intl.formatMessage(workspaceMessages.aboutHeading)}
        </Title>
      }
      position="right"
      bodyContent={
        <>
          <Content>
            <Content component={ContentVariants.p}>
              {intl.formatMessage(workspaceMessages.aboutBodyIntro)}
            </Content>
            <Content component={ContentVariants.p}>
              {intl.formatMessage(workspaceMessages.aboutBodyAccess)}
            </Content>
          </Content>
          <span>
            <a
              href="https://docs.redhat.com/en/documentation/red_hat_lightspeed/1-latest/html/viewing_and_managing_system_inventory/deploying-insights-with-rhca"
              target="_blank"
              rel="noopener noreferrer"
            >
              {intl.formatMessage(workspaceMessages.aboutLink)}
              <ExternalLinkAltIcon
                aria-hidden="true"
                focusable="false"
                className="pf-v6-u-ml-xs"
              />
            </a>
          </span>
        </>
      }
    >
      <Button
        icon={<OutlinedQuestionCircleIcon />}
        variant="plain"
        aria-label={intl.formatMessage(workspaceMessages.aboutOpenAriaLabel)}
        ouiaId="AboutInventoryWorkspacesPopover"
      />
    </Popover>
  );
};

export default InventoryGroupsPopover;

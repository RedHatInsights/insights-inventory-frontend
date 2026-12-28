import React, { useEffect } from 'react';
import { useIntl } from 'react-intl';
import InventoryGroups from '../components/InventoryGroups';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';
import {
  PageHeader,
  PageHeaderTitle,
} from '@redhat-cloud-services/frontend-components/PageHeader';
import { Flex, FlexItem } from '@patternfly/react-core';
import InventoryGroupsPopover from '../components/InventoryGroups/SmallComponents/Popover';
import { OutageAlert } from '../components/OutageAlert';
import { workspaceMessages } from '../components/InventoryGroups/messages';

const Groups = () => {
  const chrome = useChrome();
  const intl = useIntl();

  useEffect(() => {
    chrome?.hideGlobalFilter?.(true);
    chrome?.updateDocumentTitle?.(
      intl.formatMessage(workspaceMessages.documentTitle),
    );
  }, [chrome, intl]);

  return (
    <React.Fragment>
      <PageHeader>
        <Flex
          style={{ alignItems: 'center' }}
          spaceItems={{ default: 'spaceItemsSm' }}
        >
          <FlexItem>
            <PageHeaderTitle
              title={intl.formatMessage(workspaceMessages.pageTitle)}
              data-ouia-component-id="workspaces-header-title"
            />
          </FlexItem>
          <FlexItem>
            <InventoryGroupsPopover />
          </FlexItem>
        </Flex>
        <OutageAlert />
      </PageHeader>
      <InventoryGroups />
    </React.Fragment>
  );
};

export default Groups;

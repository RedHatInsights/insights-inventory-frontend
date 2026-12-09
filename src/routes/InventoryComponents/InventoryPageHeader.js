import React, { useContext } from 'react';
import PropTypes from 'prop-types';
import {
  Flex,
  Split,
  SplitItem,
  ToggleGroup,
  ToggleGroupItem,
  Content,
  ContentVariants,
  Tooltip,
  FlexItem,
} from '@patternfly/react-core';
import {
  PageHeader,
  PageHeaderTitle,
} from '@redhat-cloud-services/frontend-components/PageHeader';
import { DesktopIcon } from '@patternfly/react-icons';
import FontAwesomeImageIcon from '../../components/FontAwesomeImageIcon';
import { AccountStatContext } from '../../Contexts';
import { pageContents } from './InventoryPageContents';
import { InventoryPopover } from './InventoryPopover';
import { OutageAlert } from '../../components/OutageAlert';
import { FormattedMessage, useIntl } from 'react-intl';

const InventoryContentToggle = ({ changeMainContent, mainContent }) => {
  const intl = useIntl();
  const systemsLabel = intl.formatMessage({
    id: 'inventory.systems.toggle.systems',
    defaultMessage: 'View by systems',
  });
  const imagesLabel = intl.formatMessage({
    id: 'inventory.systems.toggle.images',
    defaultMessage: 'View by images',
  });

  return (
    <Split hasGutter>
      <SplitItem>
        <Content>
          <Content style={{ paddingTop: '5px' }} component={ContentVariants.h4}>
            <FormattedMessage
              id="inventory.systems.toggle.view-by"
              defaultMessage="View by"
            />
          </Content>
        </Content>
      </SplitItem>
      <SplitItem>
        <ToggleGroup
          aria-label={intl.formatMessage({
            id: 'inventory.systems.toggle.aria-label',
            defaultMessage: 'Inventory content toggle',
          })}
        >
          <Tooltip
            content={systemsLabel}
            triggerRef={() => document.getElementById('view-by-systems-toggle')}
          />
          <ToggleGroupItem
            id="view-by-systems-toggle"
            icon={<DesktopIcon />}
            aria-label={systemsLabel}
            isSelected={mainContent === pageContents.systemsInventory.key}
            onChange={() =>
              changeMainContent(pageContents.systemsInventory.key)
            }
          />
          <Tooltip
            content={imagesLabel}
            triggerRef={() => document.getElementById('view-by-images-toggle')}
          />
          <ToggleGroupItem
            id="view-by-images-toggle"
            icon={<FontAwesomeImageIcon />}
            aria-label={imagesLabel}
            isSelected={mainContent === pageContents.bifrost.key}
            onChange={() => changeMainContent(pageContents.bifrost.key)}
          />
        </ToggleGroup>
      </SplitItem>
    </Split>
  );
};

const InventoryPageHeader = (toggleProps) => {
  const { hasBootcImages } = useContext(AccountStatContext);
  return (
    <PageHeader className="pf-m-light">
      <PageHeaderTitle
        title={
          <Flex
            style={{ alignItems: 'center' }}
            spaceItems={{ default: 'spaceItemsSm' }}
          >
            <FlexItem>
              <FormattedMessage
                id="inventory.systems.page-title"
                defaultMessage="Systems"
              />
            </FlexItem>
            <FlexItem>
              <InventoryPopover />
            </FlexItem>
          </Flex>
        }
        actionsContent={
          hasBootcImages && <InventoryContentToggle {...toggleProps} />
        }
      />
      <OutageAlert />
    </PageHeader>
  );
};

InventoryContentToggle.propTypes = {
  changeMainContent: PropTypes.func,
  mainContent: PropTypes.string,
};
export default InventoryPageHeader;

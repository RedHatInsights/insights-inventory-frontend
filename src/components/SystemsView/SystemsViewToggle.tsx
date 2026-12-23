import React from 'react';
import {
  Content,
  ContentVariants,
  Flex,
  FlexItem,
  ToggleGroup,
  ToggleGroupItem,
  Tooltip,
} from '@patternfly/react-core';
import { DesktopIcon } from '@patternfly/react-icons';
import { FormattedMessage, useIntl } from 'react-intl';
import FontAwesomeImageIcon from '../FontAwesomeImageIcon';
import { View } from '../../routes/SystemsPage';

interface SystemsViewToggleProps {
  view: View;
  setView: React.Dispatch<React.SetStateAction<View>>;
}

export const SystemsViewToggle = ({
  view,
  setView,
}: SystemsViewToggleProps) => {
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
    <Flex spaceItems={{ default: 'spaceItemsMd' }}>
      <FlexItem>
        <Content>
          <Content component={ContentVariants.h4}>
            <FormattedMessage
              id="inventory.systems.toggle.view-by"
              defaultMessage="View by"
            />
          </Content>
        </Content>
      </FlexItem>
      <FlexItem>
        <ToggleGroup
          aria-label={intl.formatMessage({
            id: 'inventory.systems.toggle.aria-label',
            defaultMessage: 'Inventory content toggle',
          })}
        >
          <Tooltip
            content={systemsLabel}
            triggerRef={() =>
              document.getElementById('view-by-systems-toggle')!
            }
          />
          <ToggleGroupItem
            id="view-by-systems-toggle"
            icon={<DesktopIcon />}
            aria-label={systemsLabel}
            isSelected={view === 'systems'}
            onChange={() => setView('systems')}
          />
          <Tooltip
            content={imagesLabel}
            triggerRef={() => document.getElementById('view-by-images-toggle')!}
          />
          <ToggleGroupItem
            id="view-by-images-toggle"
            icon={<FontAwesomeImageIcon />}
            aria-label={imagesLabel}
            isSelected={view === 'images'}
            onChange={() => setView('images')}
          />
        </ToggleGroup>
      </FlexItem>
    </Flex>
  );
};

export default SystemsViewToggle;

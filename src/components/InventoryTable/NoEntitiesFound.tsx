import React from 'react';
import {
  Button,
  EmptyState,
  EmptyStateBody,
  EmptyStateVariant,
  EmptyStateActions,
  EmptyStateFooter,
} from '@patternfly/react-core';
import { SearchIcon } from '@patternfly/react-icons';
import { FormattedMessage } from 'react-intl';

interface NoEntitiesFoundProps {
  entities?: 'systems' | 'workspaces' | 'tags' | 'images';
  onClearAll?: () => void;
  showIcon?: boolean;
}

const NoEntitiesFound = ({
  entities = 'systems',
  onClearAll,
  showIcon = true,
}: NoEntitiesFoundProps) => (
  <EmptyState
    headingLevel="h5"
    titleText={
      <FormattedMessage
        id="inventory.table.empty.title"
        defaultMessage="No matching {entities, select, systems {systems} workspaces {workspaces} tags {tags} images {images} other {items}} found"
        values={{ entities }}
      />
    }
    variant={EmptyStateVariant.full}
    data-ouia-component-id="empty-state"
    data-ouia-component-type="PF6/EmptyState"
    data-ouia-safe={true}
    icon={showIcon ? SearchIcon : undefined}
  >
    <EmptyStateBody>
      <FormattedMessage
        id="inventory.table.empty.instructions"
        defaultMessage="To continue, edit your filter settings and try again"
      />
    </EmptyStateBody>
    <EmptyStateFooter>
      {onClearAll !== undefined && (
        <EmptyStateActions>
          <Button variant="link" onClick={onClearAll}>
            <FormattedMessage
              id="inventory.table.empty.clear-filters"
              defaultMessage="Clear all filters"
            />
          </Button>
        </EmptyStateActions>
      )}
    </EmptyStateFooter>
  </EmptyState>
);

export default NoEntitiesFound;

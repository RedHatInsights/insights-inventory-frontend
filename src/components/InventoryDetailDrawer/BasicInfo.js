import React from 'react';
import { defineMessages, useIntl } from 'react-intl';
import PropTypes from 'prop-types';
import {
  Label,
  LabelGroup,
  Split,
  SplitItem,
  Stack,
  StackItem,
  Title,
} from '@patternfly/react-core';

import { useSelector } from 'react-redux';

const messages = defineMessages({
  openInInventory: {
    id: 'inventory.system-details.drawer.open-in-inventory',
    defaultMessage: 'Open in Inventory',
  },
  tags: {
    id: 'inventory.system-details.drawer.tags',
    defaultMessage: 'Tags:',
  },
  noTags: {
    id: 'inventory.system-details.drawer.no-tags',
    defaultMessage: 'No tags',
  },
});

const BasicInfo = ({ hideInvLink = false, showTags = false }) => {
  const intl = useIntl();
  const displayName = useSelector(
    ({ entityDetails: { entity } }) => entity?.display_name,
  );
  const systemId = useSelector(({ entityDetails: { entity } }) => entity?.id);
  const tags = useSelector(({ entityDetails: { entity } }) => entity?.tags);
  return (
    <Stack hasGutter>
      <StackItem>
        <Split>
          <SplitItem isFilled>
            <Title headingLevel="h3" size="xl">
              {displayName}
            </Title>
          </SplitItem>
          {!hideInvLink && (
            <SplitItem>
              <a
                className="ins-c-entity-detail__inv-link"
                href={`./insights/inventory/${systemId}`}
              >
                {intl.formatMessage(messages.openInInventory)}
              </a>
            </SplitItem>
          )}
        </Split>
      </StackItem>
      {showTags && (
        <StackItem>
          <Split hasGutter>
            <SplitItem>{intl.formatMessage(messages.tags)}</SplitItem>
            <SplitItem>
              <LabelGroup>
                {tags?.length !== 0
                  ? tags?.map((item, key) => (
                      <Label variant="outline" key={key}>
                        {item?.namespace && `${item?.namespace}/`}
                        {item?.key}
                        {item?.value && `=${item?.value}`}
                      </Label>
                    ))
                  : intl.formatMessage(messages.noTags)}
              </LabelGroup>
            </SplitItem>
          </Split>
        </StackItem>
      )}
    </Stack>
  );
};

BasicInfo.propTypes = {
  hideInvLink: PropTypes.bool,
  showTags: PropTypes.bool,
};

export default BasicInfo;

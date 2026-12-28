import React from 'react';
import PropTypes from 'prop-types';
import { defineMessages, useIntl } from 'react-intl';
import { OutlinedQuestionCircleIcon } from '@patternfly/react-icons';
import { Button, Popover } from '@patternfly/react-core';

const messages = defineMessages({
  action: {
    id: 'inventory.system-details.popover.action',
    defaultMessage: 'Action for {title}',
  },
});

const TitleWithPopover = ({ title, content, headerContent }) => {
  const intl = useIntl();

  return (
    <span>
      {title}
      <Popover
        headerContent={<div>{headerContent || title}</div>}
        bodyContent={<div>{content}</div>}
      >
        <Button
          icon={<OutlinedQuestionCircleIcon />}
          variant="plain"
          aria-label={intl.formatMessage(messages.action, { title })}
          className="ins-active-general_information__popover-icon"
        />
      </Popover>
    </span>
  );
};

TitleWithPopover.propTypes = {
  title: PropTypes.string.isRequired,
  content: PropTypes.string.isRequired,
  headerContent: PropTypes.string,
};

export default TitleWithPopover;

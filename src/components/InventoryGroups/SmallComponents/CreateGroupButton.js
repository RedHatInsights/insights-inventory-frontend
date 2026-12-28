import React from 'react';
import { useIntl } from 'react-intl';
import { Button, Content } from '@patternfly/react-core';
import PropTypes from 'prop-types';
import { useConditionalRBAC } from '../../../Utilities/hooks/useConditionalRBAC';
import { GENERAL_GROUPS_WRITE_PERMISSION } from '../../../constants';
import { workspaceMessages } from '../messages';

export const CreateGroupButton = ({ closeModal }) => {
  const intl = useIntl();
  const { hasAccess: canModifyGroups } = useConditionalRBAC([
    GENERAL_GROUPS_WRITE_PERMISSION,
  ]);

  return canModifyGroups ? (
    <>
      <Content component="p">
        {intl.formatMessage(workspaceMessages.createOr)}
      </Content>
      <Button variant="secondary" className="pf-v6-u-w-50" onClick={closeModal}>
        {intl.formatMessage(workspaceMessages.createButton)}
      </Button>
    </>
  ) : (
    <></>
  );
};

CreateGroupButton.propTypes = {
  closeModal: PropTypes.func,
};

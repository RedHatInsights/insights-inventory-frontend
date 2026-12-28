import { useInventoryIntl } from '../../../i18n/InventoryIntlBoundary';
import { sharedMessages } from '../../../i18n/sharedMessages';
import React from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import { useSelector } from 'react-redux';
import { Button } from '@patternfly/react-core';
import { PencilAltIcon } from '@patternfly/react-icons';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';

import { useConditionalRBAC } from '../../../Utilities/hooks/useConditionalRBAC';
import { useKesselMigrationFeatureFlag } from '../../../Utilities/hooks/useKesselMigrationFeatureFlag';
import { REQUIRED_PERMISSION_TO_MODIFY_HOST_IN_GROUP } from '../../../constants';
import NoAccessTooltipWrap from '../../NoAccessTooltipWrap';

const EditButton = ({
  writePermissions,
  variant = 'plain',
  onClick,
  className,
  noAccessTooltip,
  ...rest
}) => {
  const intl = useInventoryIntl();
  const { isProd } = useChrome();
  const isKesselEnabled = useKesselMigrationFeatureFlag();
  const entity = useSelector(({ entityDetails }) => entityDetails?.entity);

  const { hasAccess: canEditFromRbac } = useConditionalRBAC([
    REQUIRED_PERMISSION_TO_MODIFY_HOST_IN_GROUP(
      entity?.groups?.[0]?.id ?? null,
    ),
  ]);

  const isEnabled =
    Boolean(isProd?.()) ||
    writePermissions === true ||
    (typeof writePermissions !== 'boolean' && canEditFromRbac);

  const permissionDeniedTooltip =
    noAccessTooltip ??
    (isKesselEnabled && writePermissions === false
      ? intl.formatMessage(sharedMessages.editHostKessel)
      : intl.formatMessage(sharedMessages.hostWrite));

  const button = (
    <Button
      {...rest}
      icon={<PencilAltIcon />}
      type="button"
      className={classnames('ins-c-inventory__detail--action', className)}
      aria-label={intl.formatMessage(sharedMessages.edit)}
      variant={variant}
      onClick={isEnabled ? onClick : undefined}
      isAriaDisabled={!isEnabled}
    />
  );

  return (
    <NoAccessTooltipWrap
      isEnabled={isEnabled}
      tooltipContent={permissionDeniedTooltip}
    >
      {button}
    </NoAccessTooltipWrap>
  );
};

EditButton.propTypes = {
  writePermissions: PropTypes.bool,
  noAccessTooltip: PropTypes.string,
  /** 'plain' for field-specific inline edit (default), 'link' for full-page edit */
  variant: PropTypes.oneOf(['plain', 'link']),
  onClick: PropTypes.func.isRequired,
  className: PropTypes.string,
};

export default EditButton;

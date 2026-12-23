import React from 'react';
import { defineMessages, useIntl } from 'react-intl';
import PropTypes from 'prop-types';
import {
  Content,
  Icon,
  Label,
  Popover,
  PopoverPosition,
} from '@patternfly/react-core';
import FontAwesomeImageIcon from '../FontAwesomeImageIcon';
import { BundleIcon } from '@patternfly/react-icons';

const messages = defineMessages({
  imageLabel: {
    id: 'inventory.system-details.os-mode.image-label',
    defaultMessage: 'Image-based',
  },
  packageLabel: {
    id: 'inventory.system-details.os-mode.package-label',
    defaultMessage: 'Package-based',
  },
  imageHeader: {
    id: 'inventory.system-details.os-mode.image-header',
    defaultMessage: 'Image-based system',
  },
  packageHeader: {
    id: 'inventory.system-details.os-mode.package-header',
    defaultMessage: 'Package-based system',
  },
  imageDescriptionOne: {
    id: 'inventory.system-details.os-mode.image-description-one',
    defaultMessage:
      'Image mode for Red Hat Enterprise Linux and Immutable (OSTree) are version-controlled deployment models that support atomic updates and rollbacks.',
  },
  imageDescriptionTwo: {
    id: 'inventory.system-details.os-mode.image-description-two',
    defaultMessage:
      'Image mode delivers the OS as a container image, while Immutable (OSTree) manages it as a versioned file system tree – both providing consistency and reliability similar to containerized applications.',
  },
  packageDescription: {
    id: 'inventory.system-details.os-mode.package-description',
    defaultMessage:
      'Package-based deployment is a familiar Red Hat Enterprise Linux (RHEL) experience across any footprint where the OS is assembled and updated from rpm packages. This is traditionally how RHEL is deployed and will remain the preferred method for many.',
  },
});

const OsModeLabel = ({ osMode = 'package' }) => {
  const intl = useIntl();
  const format = (message) => intl.formatMessage(message);
  const modeContent = {
    image: {
      label: format(messages.imageLabel),
      header: format(messages.imageHeader),
      bodyContent: (
        <Content>
          <Content component="p">
            {format(messages.imageDescriptionOne)}
          </Content>
          <Content component="p">
            {format(messages.imageDescriptionTwo)}
          </Content>
        </Content>
      ),
      icon: <FontAwesomeImageIcon />,
    },
    package: {
      label: format(messages.packageLabel),
      header: format(messages.packageHeader),
      bodyContent: (
        <Content>
          <Content component="p">{format(messages.packageDescription)}</Content>
        </Content>
      ),
      icon: <BundleIcon />,
    },
  };

  return (
    <Popover
      triggerAction="hover"
      position={PopoverPosition.right}
      headerContent={modeContent[osMode].header}
      bodyContent={<div>{modeContent[osMode].bodyContent}</div>}
    >
      <Label icon={<Icon>{modeContent[osMode].icon}</Icon>}>
        {modeContent[osMode].label}
      </Label>
    </Popover>
  );
};

OsModeLabel.propTypes = {
  osMode: PropTypes.oneOf(['package', 'image']),
};

export default OsModeLabel;

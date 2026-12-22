import React from 'react';
import { useIntl } from 'react-intl';
import InsightsLink from '@redhat-cloud-services/frontend-components/InsightsLink';
import { ConversionPopover } from '../../../../InventoryTable/ConversionPopover/ConversionPopover';
import { Flex, FlexItem, Icon, Popover } from '@patternfly/react-core';
import { BundleIcon } from '@patternfly/react-icons';
import FontAwesomeImageIcon from '../../../../FontAwesomeImageIcon';
import CellValue from '../../CellValue';

export type DisplayNameValue = {
  id?: string;
  displayName: string | null | undefined;
  isImageBased?: boolean;
  isCentosLinux?: boolean;
};

interface DisplayNameProps {
  value: DisplayNameValue;
}

const DisplayName = ({ value }: DisplayNameProps) => {
  const intl = useIntl();

  if (value.displayName === null || value.displayName === undefined) {
    return (
      <CellValue
        type="notAvailable"
        reason={intl.formatMessage({
          id: 'inventory.systems.cells.display-name.not-available',
          defaultMessage: 'Display name data is not available for this system',
        })}
      />
    );
  }

  const displayNameContent =
    value.id !== null && value.id !== undefined ? (
      <InsightsLink app="inventory" to={value.id} preview={false}>
        {value.displayName}
      </InsightsLink>
    ) : (
      value.displayName
    );

  const displayNameValue = (
    <div className="ins-composed-col sentry-mask data-hj-suppress">
      <div key="data">
        <Flex gap={{ default: 'gapSm' }}>
          <FlexItem>
            {value.isImageBased ? (
              <Popover
                triggerAction="hover"
                headerContent={intl.formatMessage({
                  id: 'inventory.systems.cells.display-name.image-mode.title',
                  defaultMessage: 'Image-based system',
                })}
                bodyContent={
                  <div>
                    {intl.formatMessage({
                      id: 'inventory.systems.cells.display-name.image-mode.description',
                      defaultMessage:
                        'Image mode for Red Hat Enterprise Linux is a container-native approach that uses the same bits but delivers them as a container image. Updates are immutable and the experience is very close to running a containerized application.',
                    })}
                  </div>
                }
              >
                <Icon
                  aria-label={intl.formatMessage({
                    id: 'inventory.systems.cells.display-name.image-mode.aria-label',
                    defaultMessage: 'Image mode icon',
                  })}
                >
                  <FontAwesomeImageIcon
                    fill="var(--pf-t--global--icon--color--subtle)"
                    margin="0px"
                  />
                </Icon>
              </Popover>
            ) : (
              <Popover
                triggerAction="hover"
                headerContent={intl.formatMessage({
                  id: 'inventory.systems.cells.display-name.package-mode.title',
                  defaultMessage: 'Package-based system',
                })}
                bodyContent={
                  <div>
                    {intl.formatMessage({
                      id: 'inventory.systems.cells.display-name.package-mode.description',
                      defaultMessage:
                        'Package mode is a familiar RHEL experience across any footprint where the OS is assembled and updated from rpm packages. This is traditionally how RHEL is deployed and will remain the preferred method for many.',
                    })}
                  </div>
                }
              >
                <Icon
                  aria-label={intl.formatMessage({
                    id: 'inventory.systems.cells.display-name.package-mode.aria-label',
                    defaultMessage: 'Package mode icon',
                  })}
                >
                  <BundleIcon color="var(--pf-t--global--icon--color--subtle)" />
                </Icon>
              </Popover>
            )}
          </FlexItem>
          <FlexItem>{displayNameContent}</FlexItem>
          <FlexItem>{value.isCentosLinux && <ConversionPopover />}</FlexItem>
        </Flex>
      </div>
    </div>
  );

  return <CellValue type="present" value={displayNameValue} />;
};

export default DisplayName;

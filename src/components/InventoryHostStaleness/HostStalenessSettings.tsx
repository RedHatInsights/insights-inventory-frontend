import { stalenessSettingsMessages as messages } from './settingsMessages';
import { Button, Flex, FlexItem } from '@patternfly/react-core';
import React from 'react';
import { useIntl } from 'react-intl';
import BaseDropdown from './BaseDropdown';
import { fields } from './constants';
import type { Staleness } from './HostStalenessCard';
import { HostStalenessResetPopover } from './HostStalenessResetPopover';

interface StalenessSettingsProps {
  staleness: Staleness;
  setStaleness: React.Dispatch<React.SetStateAction<Staleness>>;
  isEditing: boolean;
  isStalenessValid: boolean;
  setIsStalenessValid: React.Dispatch<React.SetStateAction<boolean>>;
  defaultStaleness: Staleness;
  isStalenessDefault: boolean;
}

const HostStalenessSettings = ({
  isEditing,
  staleness,
  setStaleness,
  isStalenessValid,
  setIsStalenessValid,
  isStalenessDefault,
  defaultStaleness,
}: StalenessSettingsProps) => {
  const intl = useIntl();
  const resetToDefault = () => {
    setStaleness({ ...staleness, ...defaultStaleness });
  };

  return (
    <React.Fragment>
      <Flex spaceItems={{ default: 'spaceItems2xl' }} className="pf-v6-u-mb-xl">
        {fields.map((field) => (
          <FlexItem key={field.apiKey}>
            <BaseDropdown
              ouiaId={field.ouiaId}
              items={field.days.map((value) => ({
                name: intl.formatMessage(
                  value < 365 ? messages.days : messages.years,
                  { count: value < 365 ? value : Math.floor(value / 365) },
                ),
                value,
              }))}
              apiKey={field.apiKey}
              currentItem={staleness[field.apiKey]}
              isDisabled={!isEditing}
              title={intl.formatMessage(field.title)}
              staleness={staleness}
              setStaleness={setStaleness}
              modalMessage={intl.formatMessage(field.modalMessage)}
              isStalenessValid={isStalenessValid}
              setIsStalenessValid={setIsStalenessValid}
            />
          </FlexItem>
        ))}
        {isEditing ? (
          <Flex alignSelf={{ default: 'alignSelfCenter' }}>
            <FlexItem style={{ width: '200px' }}>
              <Button
                variant="link"
                role="button"
                onClick={() => resetToDefault()}
                isInline
                ouiaId="reset-to-default"
                isDisabled={isStalenessDefault}
              >
                {intl.formatMessage(messages.reset)}
              </Button>
              <HostStalenessResetPopover />
            </FlexItem>
          </Flex>
        ) : (
          <div style={{ width: '200px' }}></div>
        )}
      </Flex>
    </React.Fragment>
  );
};

export default HostStalenessSettings;

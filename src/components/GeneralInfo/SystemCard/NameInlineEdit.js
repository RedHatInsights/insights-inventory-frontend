import React, { Fragment, useEffect, useState } from 'react';
import { defineMessages, useIntl } from 'react-intl';
import PropTypes from 'prop-types';
import {
  Button,
  ClipboardCopy,
  FormGroup,
  FormHelperText,
  HelperText,
  HelperTextItem,
  Icon,
  Flex,
  FlexItem,
  TextInput,
  Truncate,
  ValidatedOptions,
} from '@patternfly/react-core';
import { TimesIcon, CheckIcon } from '@patternfly/react-icons';
import EditButton from '../EditButton';
import { commonMessages } from '../../../i18n/commonMessages';

const ensureString = (v) => (typeof v === 'string' ? v : '');

const messages = defineMessages({
  name: {
    id: 'inventory.system-details.name-inline-edit.input-label',
    defaultMessage: 'name',
  },
  nameCannotBeBlank: {
    id: 'inventory.system-details.name-inline-edit.name-required',
    defaultMessage: 'Name cannot be blank',
  },
  submit: {
    id: 'inventory.system-details.name-inline-edit.submit',
    defaultMessage: 'submit',
  },
  cancel: {
    id: 'inventory.system-details.name-inline-edit.cancel',
    defaultMessage: 'cancel',
  },
});

export const NameInlineEdit = ({
  textValue,
  onSubmit,
  writePermissions,
  showCopyButton = false,
}) => {
  const intl = useIntl();
  const value = ensureString(textValue);
  const [currentValue, setCurrentValue] = useState(value);
  const [isEditingOpen, setEditingOpen] = useState(false);

  useEffect(() => {
    setCurrentValue(value);
  }, [value]);

  const isValid = ensureString(currentValue).trim().length !== 0;

  return isEditingOpen ? (
    <FormGroup>
      <div className="pf-v6-c-inline-edit__group">
        <div style={{ width: '100%' }}>
          <TextInput
            aria-label={intl.formatMessage(messages.name)}
            value={currentValue}
            onChange={(_e, value) => setCurrentValue(value)}
            validated={!isValid && ValidatedOptions.error}
          />
          <FormHelperText>
            <HelperText aria-live="polite">
              {!isValid && (
                <HelperTextItem variant="error">
                  {intl.formatMessage(messages.nameCannotBeBlank)}
                </HelperTextItem>
              )}
            </HelperText>
          </FormHelperText>
        </div>
        <div className="pf-v6-c-inline-edit__group pf-v6-m-action-group pf-v6-m-icon-group">
          <div className="pf-v6-c-inline-edit__action pf-v6-m-valid pf-v6-u-display-inline">
            <Button
              icon={<CheckIcon />}
              variant="plain"
              type="button"
              aria-label={intl.formatMessage(messages.submit)}
              onClick={() => {
                onSubmit(currentValue);
                setEditingOpen(false);
                setCurrentValue(value);
              }}
              isDisabled={!isValid}
              className="pf-v6-u-display-inline"
            />
          </div>
          <div
            className="pf-v6-c-inline-edit__action"
            style={{
              display: 'inline',
            }}
          >
            <Button
              icon={
                <Icon>
                  <TimesIcon />
                </Icon>
              }
              variant="plain"
              type="button"
              aria-label={intl.formatMessage(messages.cancel)}
              onClick={() => {
                setEditingOpen(false);
                setCurrentValue(value);
              }}
              className="pf-v6-u-display-inline"
            />
          </div>
        </div>
      </div>
    </FormGroup>
  ) : (
    <Fragment>
      {showCopyButton ? (
        <Flex
          spaceItems={{ default: 'spaceItemsSm' }}
          alignItems={{ default: 'alignItemsCenter' }}
        >
          <FlexItem style={{ minWidth: 0, maxWidth: '40ch' }}>
            <ClipboardCopy
              isReadOnly
              variant="inline-compact"
              truncation={{ maxCharsDisplayed: 32 }}
              copyAriaLabel={intl.formatMessage(commonMessages.copyToClipboard)}
              hoverTip={intl.formatMessage(commonMessages.copyToClipboard)}
              clickTip={intl.formatMessage(commonMessages.copiedToClipboard)}
            >
              {value || ''}
            </ClipboardCopy>
          </FlexItem>
          <FlexItem>
            <EditButton
              writePermissions={writePermissions}
              onClick={() => setEditingOpen(true)}
            />
          </FlexItem>
        </Flex>
      ) : (
        <>
          {value ? <Truncate maxCharsDisplayed={32} content={value} /> : value}
          <EditButton
            writePermissions={writePermissions}
            onClick={() => setEditingOpen(true)}
          />
        </>
      )}
    </Fragment>
  );
};

NameInlineEdit.propTypes = {
  textValue: PropTypes.string.isRequired,
  onSubmit: PropTypes.func.isRequired,
  writePermissions: PropTypes.bool.isRequired,
  showCopyButton: PropTypes.bool,
};

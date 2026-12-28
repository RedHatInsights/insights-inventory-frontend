import { englishIntl } from '../../../../i18n/englishIntl';
import { sharedMessages } from '../../../../i18n/sharedMessages';
import React from 'react';
import validatorTypes from '@data-driven-forms/react-form-renderer/validator-types';
import componentTypes from '@data-driven-forms/react-form-renderer/component-types';
import { nameValidator } from '../../helpers/validate';
import {
  FormGroup,
  FormHelperText,
  HelperText,
  HelperTextItem,
  Content,
  TextInput,
} from '@patternfly/react-core';
import awesomeDebouncePromise from 'awesome-debounce-promise';
import { getWritableGroups } from '../../utils/api';
import { useFieldApi } from '@data-driven-forms/react-form-renderer';
import { showError } from '@data-driven-forms/pf4-component-mapper';

export const createGroupSchema = (namePresenceValidator) => ({
  fields: [
    {
      component: componentTypes.TEXT_FIELD,
      name: 'name',
      label: 'Workspace name',
      helperText:
        'Can only contain letters, numbers, spaces, hyphens ( - ), and underscores ( _ ).',
      isRequired: true,
      autoFocus: true,
      validate: [
        // async validator has to be first in the list
        namePresenceValidator,
        { type: validatorTypes.REQUIRED },
        { type: validatorTypes.MAX_LENGTH, threshold: 50 },
        nameValidator,
      ],
    },
  ],
});

export const confirmSystemsAddSchema = (hostsNumber, intl = englishIntl) => ({
  fields: [
    {
      component: componentTypes.PLAIN_TEXT,
      name: 'warning-message',
      label: intl.formatMessage(sharedMessages.movedHostConfirm, {
        count: hostsNumber,
      }),
    },
    {
      component: componentTypes.CHECKBOX,
      name: 'confirmation',
      label: intl.formatMessage(sharedMessages.acknowledgeMove),
      validate: [{ type: validatorTypes.REQUIRED }],
    },
  ],
});

export const WorkspaceNameTextField = (props) => {
  const fieldData = useFieldApi(props);
  const meta = {
    ...fieldData.meta,
    // Use Final Form's edit state so async validation shows before blur and
    // remains in sync with the form lifecycle.
    touched: fieldData.meta.touched || fieldData.meta.modified,
  };

  const { validated } = fieldData.meta.validating
    ? { validated: 'indeterminate' }
    : showError(meta, fieldData.validateOnMount);

  const validationInternal =
    (meta.touched || fieldData.validateOnMount) &&
    (meta.error || meta.submitError || meta.warning);
  return (
    <FormGroup
      label={fieldData?.label}
      isRequired={fieldData?.isRequired}
      fieldId={fieldData.id || fieldData.input.name}
    >
      <TextInput
        {...fieldData.input}
        isRequired={fieldData?.isRequired}
        validated={validated}
        id={fieldData.id || fieldData.input.name}
      />
      {(fieldData?.helperText || ['error', 'warning'].includes(validated)) && (
        <FormHelperText>
          <HelperText>
            <HelperTextItem variant={validated}>
              {validationInternal || fieldData?.helperText}
            </HelperTextItem>
          </HelperText>
        </FormHelperText>
      )}
    </FormGroup>
  );
};

const createDescription = (hosts) => {
  return (
    <Content component="p">
      Select a workspace to add{' '}
      <strong>
        {hosts.length > 1 ? `${hosts.length} systems` : hosts[0].display_name}
      </strong>{' '}
      to, or create a new one.
    </Content>
  );
};

//this is a custom schema that is passed via additional mappers to the Modal component
//it allows to create custom item types in the modal

const loadOptions = awesomeDebouncePromise(
  async (searchValue, chrome, isKesselEnabled) => {
    const fetchedGroups = await getWritableGroups(
      searchValue,
      { page: 1, per_page: 100 }, // TODO: make the list paginated
      isKesselEnabled
        ? undefined
        : () => chrome.getUserPermissions('inventory'),
    );

    return fetchedGroups.map(({ name, id }) => ({
      label: name,
      value: JSON.stringify({ id, name }), // stringify is a workaround for https://github.com/data-driven-forms/react-forms/issues/1401
    }));
  },
  250,
  { onlyResolvesLast: false },
);

export const addHostSchema = (hosts, chrome, isKesselEnabled = false) => ({
  fields: [
    {
      component: componentTypes.PLAIN_TEXT,
      name: 'description',
      label: createDescription(hosts),
    },
    {
      component: 'select',
      name: 'group',
      label: 'Select workspace',
      simpleValue: true,
      isSearchable: true, // enables typeahead
      isRequired: true,
      isClearable: true,
      placeholder: 'Type or click to select a workspace',
      loadOptions: (searchValue) =>
        loadOptions(searchValue, chrome, isKesselEnabled),
      options: [],
      validate: [{ type: validatorTypes.REQUIRED }],
      updatingMessage: 'Loading workspaces...',
      loadingMessage: 'Loading workspaces...',
    },
    {
      component: 'create-group-btn',
      name: 'create-group-btn',
      isRequired: true,
    },
  ],
});

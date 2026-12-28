import React from 'react';
import validatorTypes from '@data-driven-forms/react-form-renderer/validator-types';
import componentTypes from '@data-driven-forms/react-form-renderer/component-types';
import { createNameValidator } from '../../helpers/validate';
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
import { workspaceMessages } from '../../messages';

export const createGroupSchema = (namePresenceValidator, intl) => ({
  fields: [
    {
      component: componentTypes.TEXT_FIELD,
      name: 'name',
      label: intl.formatMessage(workspaceMessages.nameFieldLabel),
      helperText: intl.formatMessage(workspaceMessages.nameHelper),
      isRequired: true,
      autoFocus: true,
      validate: [
        // async validator has to be first in the list
        namePresenceValidator,
        { type: validatorTypes.REQUIRED },
        { type: validatorTypes.MAX_LENGTH, threshold: 50 },
        createNameValidator(intl.formatMessage(workspaceMessages.invalidName)),
      ],
    },
  ],
});

export const confirmSystemsAddSchema = (hostsNumber) => ({
  fields: [
    {
      component: componentTypes.PLAIN_TEXT,
      name: 'warning-message',
      label: `${hostsNumber} of the systems you selected already belong to a workspace.
        Moving them to a different workspace will impact their configuration.`,
    },
    {
      component: componentTypes.CHECKBOX,
      name: 'confirmation',
      label: 'I acknowledge that this action cannot be undone.',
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

const createDescription = (hosts, intl) => {
  const isMultipleHosts = hosts.length > 1;

  return (
    <Content component="p">
      {intl.formatMessage(
        isMultipleHosts
          ? workspaceMessages.addDescriptionMany
          : workspaceMessages.addDescriptionOne,
        isMultipleHosts
          ? { count: <strong>{hosts.length}</strong> }
          : { systemName: <strong>{hosts[0].display_name}</strong> },
      )}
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

export const addHostSchema = (hosts, chrome, isKesselEnabled, intl) => ({
  fields: [
    {
      component: componentTypes.PLAIN_TEXT,
      name: 'description',
      label: createDescription(hosts, intl),
    },
    {
      component: 'select',
      name: 'group',
      label: intl.formatMessage(workspaceMessages.selectWorkspace),
      simpleValue: true,
      isSearchable: true, // enables typeahead
      isRequired: true,
      isClearable: true,
      placeholder: intl.formatMessage(
        workspaceMessages.workspaceSelectorPlaceholder,
      ),
      loadOptions: (searchValue) =>
        loadOptions(searchValue, chrome, isKesselEnabled),
      options: [],
      validate: [{ type: validatorTypes.REQUIRED }],
      updatingMessage: intl.formatMessage(
        workspaceMessages.workspaceSelectorLoading,
      ),
      loadingMessage: intl.formatMessage(
        workspaceMessages.workspaceSelectorLoading,
      ),
    },
    {
      component: 'create-group-btn',
      name: 'create-group-btn',
      isRequired: true,
    },
  ],
});

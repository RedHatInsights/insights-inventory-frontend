import { defineMessages } from 'react-intl';
import type {
  CheckboxFilterSpec,
  FilterSpec,
  SingleSelectFilterSpec,
} from '../types';
import { commonFilterOptionMessages } from '../commonFilterOptionMessages';

const APP_NAME = 'content' as const;

const contentFilterMessages = defineMessages({
  installableAdvisoryTypeTitle: {
    id: 'systems.filters.content.installable-advisory-type.title',
    defaultMessage: 'Installable advisory type',
  },
  installableAdvisoryTypePlaceholder: {
    id: 'systems.filters.content.installable-advisory-type.placeholder',
    defaultMessage: 'Filter by installable advisory type',
  },
  templateTitle: {
    id: 'systems.filters.content.template.title',
    defaultMessage: 'Template',
  },
  templatePlaceholder: {
    id: 'systems.filters.content.template.placeholder',
    defaultMessage: 'Filter by template',
  },
  securityAdvisories: {
    id: 'systems.filters.content.options.security-advisories',
    defaultMessage: 'Security advisories',
  },
  bugFixes: {
    id: 'systems.filters.content.options.bug-fixes',
    defaultMessage: 'Bug fixes',
  },
  enhancements: {
    id: 'systems.filters.content.options.enhancements',
    defaultMessage: 'Enhancements',
  },
  other: {
    id: 'systems.filters.content.options.other',
    defaultMessage: 'Other',
  },
});

export const installableAdvisoryTypeSpec: CheckboxFilterSpec = {
  type: 'checkbox',
  appName: APP_NAME,
  filterId: 'installable_advisory_type',
  messages: {
    title: contentFilterMessages.installableAdvisoryTypeTitle,
    placeholder: contentFilterMessages.installableAdvisoryTypePlaceholder,
  },
  defaultValue: [],
  options: [
    {
      label: contentFilterMessages.securityAdvisories.defaultMessage,
      value: 'security',
      message: contentFilterMessages.securityAdvisories,
    },
    {
      label: contentFilterMessages.bugFixes.defaultMessage,
      value: 'bugfix',
      message: contentFilterMessages.bugFixes,
    },
    {
      label: contentFilterMessages.enhancements.defaultMessage,
      value: 'enhancement',
      message: contentFilterMessages.enhancements,
    },
    {
      label: contentFilterMessages.other.defaultMessage,
      value: 'other',
      message: contentFilterMessages.other,
    },
    {
      label: commonFilterOptionMessages.notEvaluated.defaultMessage,
      value: 'not_evaluated',
      message: commonFilterOptionMessages.notEvaluated,
    },
  ],
};

export const templateSpec: SingleSelectFilterSpec = {
  type: 'single-select',
  appName: APP_NAME,
  filterId: 'template',
  messages: {
    title: contentFilterMessages.templateTitle,
    placeholder: contentFilterMessages.templatePlaceholder,
  },
  defaultValue: [],
  options: [
    {
      label: commonFilterOptionMessages.present.defaultMessage,
      value: 'present',
      message: commonFilterOptionMessages.present,
    },
    {
      label: commonFilterOptionMessages.notPresent.defaultMessage,
      value: 'not_present',
      message: commonFilterOptionMessages.notPresent,
    },
  ],
};

export const contentFilterSpecs: readonly FilterSpec[] = [
  installableAdvisoryTypeSpec,
  templateSpec,
];

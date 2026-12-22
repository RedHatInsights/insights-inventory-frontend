import { defineMessages } from 'react-intl';
import type { CheckboxFilterSpec, FilterSpec } from '../types';
import { commonFilterOptionMessages } from '../commonFilterOptionMessages';

const APP_NAME = 'advisor' as const;

const advisorFilterMessages = defineMessages({
  recommendationSeverityTitle: {
    id: 'systems.filters.advisor.recommendation-severity.title',
    defaultMessage: 'Recommendation severity',
  },
  recommendationSeverityPlaceholder: {
    id: 'systems.filters.advisor.recommendation-severity.placeholder',
    defaultMessage: 'Filter by recommendation severity',
  },
  incidentStatusTitle: {
    id: 'systems.filters.advisor.incident-status.title',
    defaultMessage: 'Incidents',
  },
  incidentStatusPlaceholder: {
    id: 'systems.filters.advisor.incident-status.placeholder',
    defaultMessage: 'Filter by incidents',
  },
});

export const recommendationSeveritySpec: CheckboxFilterSpec = {
  type: 'checkbox',
  appName: APP_NAME,
  filterId: 'recommendation_severity',
  messages: {
    title: advisorFilterMessages.recommendationSeverityTitle,
    placeholder: advisorFilterMessages.recommendationSeverityPlaceholder,
  },
  defaultValue: [],
  options: [
    {
      label: commonFilterOptionMessages.critical.defaultMessage,
      value: 'critical',
      message: commonFilterOptionMessages.critical,
    },
    {
      label: commonFilterOptionMessages.important.defaultMessage,
      value: 'important',
      message: commonFilterOptionMessages.important,
    },
    {
      label: commonFilterOptionMessages.moderate.defaultMessage,
      value: 'moderate',
      message: commonFilterOptionMessages.moderate,
    },
    {
      label: commonFilterOptionMessages.low.defaultMessage,
      value: 'low',
      message: commonFilterOptionMessages.low,
    },
    {
      label: commonFilterOptionMessages.notAnalyzed.defaultMessage,
      value: 'not_analyzed',
      message: commonFilterOptionMessages.notAnalyzed,
    },
  ],
};

export const incidentStatusSpec: CheckboxFilterSpec = {
  type: 'checkbox',
  appName: APP_NAME,
  filterId: 'incident_status',
  messages: {
    title: advisorFilterMessages.incidentStatusTitle,
    placeholder: advisorFilterMessages.incidentStatusPlaceholder,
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
    {
      label: commonFilterOptionMessages.notAnalyzed.defaultMessage,
      value: 'not_analyzed',
      message: commonFilterOptionMessages.notAnalyzed,
    },
  ],
};

export const advisorFilterSpecs: readonly FilterSpec[] = [
  incidentStatusSpec,
  recommendationSeveritySpec,
];

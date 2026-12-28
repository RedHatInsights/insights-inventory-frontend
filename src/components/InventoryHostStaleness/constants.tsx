import { stalenessSettingsMessages as messages } from './settingsMessages';
import React from 'react';
import type { IntlShape } from 'react-intl';
import { Staleness } from './HostStalenessCard';
import { STALENESS_MESSAGES } from '../../Utilities/staleness';

export const GENERAL_HOST_STALENESS_WRITE_PERMISSION =
  'staleness:staleness:write';
export const GENERAL_HOST_STALENESS_READ_PERMISSION =
  'staleness:staleness:read';

const DAY_IN_SECONDS = 86400;

//backend requires a buffer specifically for 1 this option
export const secondsToDaysConversion = (seconds: number) => {
  if (seconds === 104400) {
    return 1;
  } else {
    return seconds / DAY_IN_SECONDS;
  }
};

export const daysToSecondsConversion = (
  days: number,
  apiKey: HostStalenessApiKey,
) => {
  //backend requires a buffer specifically for 1 this option
  if (apiKey === 'conventional_time_to_stale' && days === 1) {
    return 104400;
  } else {
    return days * DAY_IN_SECONDS;
  }
};

export const hostStalenessApiKeys = [
  'conventional_time_to_stale',
  'conventional_time_to_stale_warning',
  'conventional_time_to_delete',
] as const;

export type HostStalenessApiKey = (typeof hostStalenessApiKeys)[number];

export const conditionalDropdownError = (
  staleness: Staleness,
  apiKey: HostStalenessApiKey,
  intl: IntlShape,
) => {
  const formValue = staleness[apiKey];

  if (apiKey === 'conventional_time_to_stale') {
    //@ts-expect-error FIXME factor out undefined values
    if (formValue >= staleness['conventional_time_to_stale_warning']) {
      return (
        <p
          className="pf-v6-u-font-size-sm pf-v6-u-text-color-status-danger"
          style={{ width: '200px' }}
        >
          {intl.formatMessage(messages.staleBeforeWarning)}
        </p>
      );
      //@ts-expect-error FIXME factor out undefined values
    } else if (formValue > staleness['conventional_time_to_delete']) {
      return (
        <p
          className="pf-v6-u-font-size-sm pf-v6-u-text-color-status-danger"
          style={{ width: '200px' }}
        >
          {intl.formatMessage(messages.staleBeforeDeletion)}
        </p>
      );
    } else {
      return (
        <p className="pf-v6-u-font-size-sm ">
          {intl.formatMessage(messages.maxDays, { count: 7 })}
        </p>
      );
    }
  }
  if (apiKey === 'conventional_time_to_stale_warning') {
    //@ts-expect-error FIXME factor out undefined values
    if (formValue >= staleness['conventional_time_to_delete']) {
      return (
        <p
          className="pf-v6-u-font-size-sm pf-v6-u-text-color-status-danger"
          style={{ width: '200px' }}
        >
          {intl.formatMessage(messages.warningBeforeDeletion)}
        </p>
      );
      //@ts-expect-error FIXME factor out undefined values
    } else if (formValue < staleness['conventional_time_to_stale']) {
      return (
        <p
          className="pf-v6-u-font-size-sm pf-v6-u-text-color-status-danger"
          style={{ width: '200px' }}
        >
          {intl.formatMessage(messages.warningAfterStale)}
        </p>
      );
    } else {
      return (
        <p className="pf-v6-u-font-size-sm " style={{ width: '200px' }}>
          {intl.formatMessage(messages.maxDays, { count: 180 })}
        </p>
      );
    }
  }
  if (apiKey === 'conventional_time_to_delete') {
    //@ts-expect-error FIXME factor out undefined values
    if (formValue < staleness['conventional_time_to_stale_warning']) {
      return (
        <p
          className="pf-v6-u-font-size-sm pf-v6-u-text-color-status-danger"
          style={{ width: '200px' }}
        >
          {intl.formatMessage(messages.deletionAfterStale)}
        </p>
      );
      //@ts-expect-error FIXME factor out undefined values
    } else if (formValue < staleness['conventional_time_to_stale']) {
      return (
        <p
          className="pf-v6-u-font-size-sm pf-v6-u-text-color-status-danger"
          style={{ width: '200px' }}
        >
          {intl.formatMessage(messages.deletionAfterWarning)}
        </p>
      );
    } else {
      return (
        <p className="pf-v6-u-font-size-sm " style={{ width: '200px' }}>
          {intl.formatMessage(messages.maxYears, { count: 2 })}
        </p>
      );
    }
  }
};

export const fields = [
  {
    title: messages.staleTitle,
    ouiaId: 'SystemStalenessDropdown',
    apiKey: 'conventional_time_to_stale',
    days: [1, 2, 3, 4, 5, 6, 7],
    modalMessage: STALENESS_MESSAGES.stale.description,
  },
  {
    title: messages.warningTitle,
    ouiaId: 'SystemStaleWarningDropdown',
    apiKey: 'conventional_time_to_stale_warning',
    days: [2, 3, 4, 5, 6, 7, 14, 21, 30, 60, 90, 120, 150, 180],
    modalMessage: STALENESS_MESSAGES.staleWarning.description,
  },
  {
    title: messages.deletionTitle,
    ouiaId: 'SystemDeletionDropdown',
    apiKey: 'conventional_time_to_delete',
    days: [3, 4, 5, 6, 7, 14, 21, 30, 60, 90, 120, 150, 180, 365, 730],
    modalMessage: STALENESS_MESSAGES.deletion.description,
  },
] as const;

export const formValidation = (
  staleness: Staleness,
  setIsFormValid: React.Dispatch<React.SetStateAction<boolean>>,
) => {
  for (let i = 0; i < hostStalenessApiKeys.length; i++) {
    const apiKey = hostStalenessApiKeys[i];
    const formValue = staleness[apiKey];

    if (
      apiKey === 'conventional_time_to_stale' &&
      //@ts-expect-error FIXME factor out undefined values
      formValue >= staleness['conventional_time_to_stale_warning']
    ) {
      setIsFormValid(false);
      break;
    }
    if (
      apiKey === 'conventional_time_to_stale_warning' &&
      //@ts-expect-error FIXME factor out undefined values
      formValue >= staleness['conventional_time_to_delete']
    ) {
      setIsFormValid(false);
      break;
    } else {
      setIsFormValid(true);
    }
  }
};

export const omitId = ({ id: _id, ...rest }: Staleness) => rest;

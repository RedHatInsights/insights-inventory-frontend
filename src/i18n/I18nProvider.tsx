import React, {
  useCallback,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { Button } from '@patternfly/react-core';
import { IntlProvider } from 'react-intl';
import { IntlErrorCode, type OnErrorFn } from '@formatjs/intl';
import useChromeLocale from '@redhat-cloud-services/frontend-components/useChromeLocale';

import englishCatalog from './messages/en.json';

type I18nProviderProps = {
  children: ReactNode;
};

const debugButtonStyle: CSSProperties = {
  bottom: '1rem',
  position: 'fixed',
  right: '1rem',
  zIndex: 9999,
};

export const decorateEnglishMessages = (
  messages: Record<string, string>,
): Record<string, string> =>
  Object.fromEntries(
    Object.entries(messages).map(([id, message]) => [id, `@@@ ${message} @@@`]),
  );

export const englishMessages = Object.fromEntries(
  Object.entries(englishCatalog).map(([id, descriptor]) => [
    id,
    descriptor.defaultMessage,
  ]),
);

export const getInitialQaMode = (
  search: string,
  isDevelopment: boolean,
): boolean =>
  isDevelopment && new URLSearchParams(search).get('i18nDebug') === '1';

export const I18nProvider = ({ children }: I18nProviderProps) => {
  const chromeLocale = useChromeLocale();
  const isDevelopment = process.env.NODE_ENV !== 'production';
  const reportedMissingIds = useRef(new Set<string>());
  const [qaMode, setQaMode] = useState(() =>
    getInitialQaMode(
      typeof window === 'undefined' ? '' : window.location.search,
      isDevelopment,
    ),
  );
  const reportMissingId = useCallback((id: string) => {
    if (reportedMissingIds.current.has(id)) return;
    reportedMissingIds.current.add(id);
    console.warn(
      `[i18n QA] Message ID "${id}" is missing from the English catalog.`,
    );
  }, []);
  const onIntlError = useCallback<OnErrorFn>(
    (error) => {
      if (error.code === IntlErrorCode.MISSING_TRANSLATION) {
        if (error.descriptor?.id) reportMissingId(error.descriptor.id);
        return;
      }
      console.error(error);
    },
    [reportMissingId],
  );
  const messages = useMemo(
    () => (qaMode ? decorateEnglishMessages(englishMessages) : englishMessages),
    [qaMode],
  );

  return (
    <IntlProvider
      locale={chromeLocale || 'en'}
      defaultLocale="en"
      messages={messages}
      onError={qaMode ? onIntlError : undefined}
    >
      {children}
      {isDevelopment && (
        <Button
          aria-label="Toggle i18n QA mode"
          aria-pressed={qaMode}
          onClick={() => setQaMode((enabled) => !enabled)}
          size="sm"
          style={debugButtonStyle}
          variant="secondary"
        >
          i18n QA: {qaMode ? 'on' : 'off'}
        </Button>
      )}
    </IntlProvider>
  );
};

export default I18nProvider;

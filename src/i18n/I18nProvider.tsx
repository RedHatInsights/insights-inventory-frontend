import React, {
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { Button } from '@patternfly/react-core';
import { IntlProvider } from 'react-intl';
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

export const I18nProvider = ({ children }: I18nProviderProps) => {
  const chromeLocale = useChromeLocale();
  const [qaMode, setQaMode] = useState(false);
  const messages = useMemo(
    () => (qaMode ? decorateEnglishMessages(englishMessages) : englishMessages),
    [qaMode],
  );

  return (
    <IntlProvider
      locale={chromeLocale || 'en'}
      defaultLocale="en"
      messages={messages}
    >
      {children}
      {process.env.NODE_ENV !== 'production' && (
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

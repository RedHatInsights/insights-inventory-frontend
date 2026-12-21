import React from 'react';
import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { FormattedMessage } from 'react-intl';

import I18nProvider, {
  decorateEnglishMessages,
  getInitialQaMode,
} from './I18nProvider';

jest.mock('@redhat-cloud-services/frontend-components/useChromeLocale', () => ({
  __esModule: true,
  default: () => 'en-US',
}));

describe('I18nProvider', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/');
  });

  it('renders English catalog messages and decorates them in QA mode', () => {
    render(
      <I18nProvider>
        <FormattedMessage
          id="inventory.systems.page-title"
          defaultMessage="Incorrect fallback"
        />
      </I18nProvider>,
    );

    expect(screen.getByText('Systems', { exact: true })).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Toggle i18n QA mode' }),
    );

    expect(
      screen.getByText('@@@ Systems @@@', { exact: true }),
    ).toBeInTheDocument();
  });

  it('decorates every English catalog value', () => {
    expect(
      decorateEnglishMessages({ first: 'First', second: 'Second' }),
    ).toEqual({ first: '@@@ First @@@', second: '@@@ Second @@@' });
  });

  it('leaves messages absent from the English catalog visibly undecorated', () => {
    window.history.replaceState({}, '', '/?i18nDebug=1');
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    render(
      <I18nProvider>
        <FormattedMessage
          id="inventory.test.missing"
          defaultMessage="Uncataloged text"
        />
      </I18nProvider>,
    );

    expect(
      screen.getByText('Uncataloged text', { exact: true }),
    ).toBeInTheDocument();
    expect(warn).toHaveBeenCalledWith(
      '[i18n QA] Message ID "inventory.test.missing" is missing from the English catalog.',
    );
    warn.mockRestore();
  });

  it('enables QA mode from the development URL option', () => {
    window.history.replaceState({}, '', '/?i18nDebug=1');

    render(
      <I18nProvider>
        <FormattedMessage
          id="inventory.systems.page-title"
          defaultMessage="Systems"
        />
      </I18nProvider>,
    );

    expect(
      screen.getByText('@@@ Systems @@@', { exact: true }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Toggle i18n QA mode' }),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  it('does not enable QA mode from the URL in production', () => {
    expect(getInitialQaMode('?i18nDebug=1', false)).toBe(false);
    expect(getInitialQaMode('?i18nDebug=1', true)).toBe(true);
  });
});

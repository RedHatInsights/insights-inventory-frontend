import React from 'react';
import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { FormattedMessage } from 'react-intl';

import I18nProvider, { decorateEnglishMessages } from './I18nProvider';

jest.mock('@redhat-cloud-services/frontend-components/useChromeLocale', () => ({
  __esModule: true,
  default: () => 'en-US',
}));

describe('I18nProvider', () => {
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
    render(
      <I18nProvider>
        <FormattedMessage
          id="inventory.test.missing"
          defaultMessage="Uncataloged text"
        />
      </I18nProvider>,
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Toggle i18n QA mode' }),
    );

    expect(
      screen.getByText('Uncataloged text', { exact: true }),
    ).toBeInTheDocument();
  });
});

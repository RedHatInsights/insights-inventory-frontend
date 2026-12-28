import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import { render as rtlRender, screen } from '@testing-library/react';
import React from 'react';
import { englishMessages } from '../../i18n/catalog';
import FactsInfo from './FactsInfo';

const render = (ui, options) =>
  rtlRender(
    <IntlProvider locale="en" defaultLocale="en" messages={englishMessages}>
      {ui}
    </IntlProvider>,
    options,
  );

jest.mock('../../Utilities/useFeatureFlag');

describe('FactsInfo', () => {
  it('should render extra label for CentOS system', () => {
    render(
      <FactsInfo
        loaded
        entity={{
          system_profile: {
            operating_system: {
              name: 'CentOS Linux',
            },
          },
        }}
      />,
    );

    expect(screen.getByText(/centos linux/i)).toBeVisible();
  });

  it('translates the UUID and last-seen labels', () => {
    render(
      <FactsInfo
        loaded
        entity={{
          id: 'test-system-id',
          last_check_in: '2026-12-20T12:00:00Z',
          per_reporter_staleness: {},
        }}
      />,
    );

    expect(screen.getByText('UUID:')).toBeVisible();
    expect(screen.getByText('Last seen:')).toBeVisible();
  });
});

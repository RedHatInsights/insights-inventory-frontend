import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { IntlProvider } from 'react-intl';
import { englishMessages } from '../i18n/I18nProvider';
import { LastSeenColumnHeader } from './LastSeenColumnHeader';

const LAST_SEEN_TOOLTIP =
  'Last seen represents the most recent time a system checked in and uploaded sufficient data for Red Hat Lightspeed analysis. The timestamps may vary between applications as they rely on different data collectors.';

describe('LastSeenColumnHeader', () => {
  it('renders the catalog header and tooltip copy', async () => {
    const user = userEvent.setup();
    render(
      <IntlProvider locale="en" defaultLocale="en" messages={englishMessages}>
        <LastSeenColumnHeader />
      </IntlProvider>,
    );

    expect(screen.getByText('Last seen')).toBeInTheDocument();
    await user.hover(screen.getByTestId('last-seen-tooltip-trigger'));
    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      LAST_SEEN_TOOLTIP,
    );
  });
});

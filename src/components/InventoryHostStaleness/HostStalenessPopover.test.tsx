import React from 'react';
import '@testing-library/jest-dom';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IntlProvider } from 'react-intl';
import HostStalenessPopover from './HostStalenessPopover';
import { englishMessages } from '../../i18n/I18nProvider';

const lifecycleDescriptions = [
  [
    'Fresh',
    'The system is active and regularly reported to the inventory application. Most systems are in this state during typical operations.',
  ],
  [
    'Stale',
    'The system has not been reported to the inventory application for some time. This can occur due to inactivity, lack of updates, disconnection, or decommissioning without proper retirement.',
  ],
  [
    'Stale warning',
    'The system has not been reported to the inventory application and is flagged for automatic deletion. Once deleted, the system will no longer appear in inventory and analysis results will no longer be available.',
  ],
] as const;

describe('HostStalenessPopover', () => {
  it('shows the literal lifecycle descriptions before the default settings', async () => {
    const user = userEvent.setup();
    render(
      <IntlProvider locale="en" messages={englishMessages}>
        <HostStalenessPopover />
      </IntlProvider>,
    );

    await user.click(
      screen.getByRole('button', { name: 'Organization level popover' }),
    );

    const dialog = await screen.findByRole('dialog');
    expect(
      within(dialog).getByText('About system staleness and deletion'),
    ).toBeVisible();
    const lifecycleList = within(dialog).getByRole('list');
    const lifecycleItems = within(lifecycleList).getAllByRole('listitem');
    expect(lifecycleItems).toHaveLength(lifecycleDescriptions.length);
    lifecycleDescriptions.forEach(([label, description], index) => {
      expect(lifecycleItems[index]).toHaveTextContent(
        `${label}: ${description}`,
      );
    });

    const defaultSettings = within(dialog).getByText('Default settings:');
    expect(
      lifecycleList.compareDocumentPosition(defaultSettings) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});

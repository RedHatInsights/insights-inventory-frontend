import React from 'react';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IntlProvider } from 'react-intl';
import HostStalenessSettings from './HostStalenessSettings';
import { englishMessages } from '../../i18n/I18nProvider';

const staleness = {
  conventional_time_to_stale: 1,
  conventional_time_to_stale_warning: 7,
  conventional_time_to_delete: 30,
};

const tooltipMessages = [
  [
    'System staleness',
    'The system has not been reported to the inventory application for some time. This can occur due to inactivity, lack of updates, disconnection, or decommissioning without proper retirement.',
  ],
  [
    'System stale warning',
    'The system has not been reported to the inventory application and is flagged for automatic deletion. Once deleted, the system will no longer appear in inventory and analysis results will no longer be available.',
  ],
] as const;

describe('HostStalenessSettings help popovers', () => {
  it.each(tooltipMessages)(
    'shows the requested %s message',
    async (title, message) => {
      const user = userEvent.setup();

      render(
        <IntlProvider locale="en" messages={englishMessages}>
          <HostStalenessSettings
            staleness={staleness}
            setStaleness={() => {}}
            isEditing={false}
            isStalenessValid
            setIsStalenessValid={() => {}}
            defaultStaleness={staleness}
            isStalenessDefault
          />
        </IntlProvider>,
      );

      await user.click(screen.getByRole('button', { name: `${title} help` }));

      expect(await screen.findByText(message)).toBeVisible();
    },
  );
});

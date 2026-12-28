import { IntlProvider } from 'react-intl';
import { englishMessages } from '../../../../i18n/catalog';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import '@testing-library/jest-dom';
import RHEL7RegContent from '../RHEL7RegContent';
import { mockFetchedKeys } from './content.fixtures';

describe('RHEL7RegContent', () => {
  it('should display activation key', async () => {
    render(
      <IntlProvider locale="en" defaultLocale="en" messages={englishMessages}>
        <Router>
          <RHEL7RegContent orgId="98765432" selectedKey={mockFetchedKeys[0]} />
        </Router>
      </IntlProvider>,
    );

    expect(
      screen.getByText(
        /subscription-manager register --activationkey activation-key-1 --org 98765432/i,
      ),
    ).toBeVisible();
  });
});

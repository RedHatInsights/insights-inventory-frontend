import { IntlProvider } from 'react-intl';
import { englishMessages } from '../../../../i18n/catalog';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import '@testing-library/jest-dom';
import RHEL8RegContent from '../RHEL8RegContent';
import { mockFetchedKeys } from './content.fixtures';

describe('RHEL8RegContent', () => {
  it('display activation key', async () => {
    render(
      <IntlProvider locale="en" defaultLocale="en" messages={englishMessages}>
        <Router>
          <RHEL8RegContent orgId="98765432" selectedKey={mockFetchedKeys[0]} />
        </Router>
      </IntlProvider>,
    );

    expect(
      screen.getByText(
        /subscription-manager register --activationkey activation-key-1 --org 98765432/i,
      ),
    ).toBeVisible();
  });

  it('safely quotes activation key names containing shell metacharacters', async () => {
    render(
      <IntlProvider locale="en" defaultLocale="en" messages={englishMessages}>
        <Router>
          <RHEL8RegContent
            orgId="98765432"
            selectedKey={{ name: 'foo; echo pwned' }}
          />
        </Router>
      </IntlProvider>,
    );

    expect(
      screen.getByText(
        /subscription-manager register --activationkey 'foo; echo pwned' --org 98765432/i,
      ),
    ).toBeVisible();
  });
});

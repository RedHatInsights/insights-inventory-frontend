import { IntlProvider } from 'react-intl';
import { englishMessages } from '../../../../i18n/catalog';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import '@testing-library/jest-dom';
import RegAssistantFooter from '../RegAssistantFooter';
import { operatingSystemList } from '../operatingSystemConstants';

describe('RegAssistantFooter', () => {
  it('should display proper footer for rhel 7', async () => {
    render(
      <IntlProvider locale="en" defaultLocale="en" messages={englishMessages}>
        <Router>
          <RegAssistantFooter operatingSystem={operatingSystemList[1]} />
        </Router>
      </IntlProvider>,
    );

    expect(
      screen.getByText(
        /Looking for ways to automate Insights registration with Satellite/,
      ),
    ).toBeVisible();

    expect(
      screen.queryAllByText(
        /read more about remote host configuration \(rhc\) options and levels of connectivity:/i,
      ),
    ).toHaveLength(0);
  });

  it('should display proper footer for rhel 8', async () => {
    render(
      <IntlProvider locale="en" defaultLocale="en" messages={englishMessages}>
        <Router>
          <RegAssistantFooter operatingSystem={operatingSystemList[2]} />
        </Router>
      </IntlProvider>,
    );

    expect(
      screen.getByText(
        /Looking for ways to automate Insights registration with Satellite/,
      ),
    ).toBeVisible();

    expect(
      screen.queryAllByText(
        /read more about remote host configuration \(rhc\) options and levels of connectivity:/i,
      ),
    ).toHaveLength(0);
  });

  it('should display proper footer for centos 7', async () => {
    render(
      <IntlProvider locale="en" defaultLocale="en" messages={englishMessages}>
        <Router>
          <RegAssistantFooter operatingSystem={operatingSystemList[0]} />
        </Router>
      </IntlProvider>,
    );

    expect(
      screen.getByText(
        /Looking for ways to automate Insights registration with Satellite/,
      ),
    ).toBeVisible();

    expect(
      screen.queryAllByText(
        /read more about remote host configuration \(rhc\) options and levels of connectivity:/i,
      ),
    ).toHaveLength(0);
  });

  it('should display proper footer for rhel 9', async () => {
    render(
      <IntlProvider locale="en" defaultLocale="en" messages={englishMessages}>
        <Router>
          <RegAssistantFooter operatingSystem={operatingSystemList[3]} />
        </Router>
      </IntlProvider>,
    );

    expect(
      screen.getByText(
        /Looking for ways to automate Insights registration with Satellite/,
      ),
    ).toBeVisible();

    expect(
      screen.getByText(
        /read more about remote host configuration \(rhc\) options and levels of connectivity:/i,
      ),
    ).toBeVisible();
  });
});

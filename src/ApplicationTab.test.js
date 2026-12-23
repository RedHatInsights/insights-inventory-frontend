import '@testing-library/jest-dom';
import React from 'react';
import { IntlProvider } from 'react-intl';
import { render, screen } from '@testing-library/react';
import ApplicationTab from './ApplicationTab';
import { englishMessages } from './i18n/catalog';
import { useConditionalRBAC } from './Utilities/hooks/useConditionalRBAC';

jest.mock('./Utilities/hooks/useConditionalRBAC', () => ({
  useConditionalRBAC: jest.fn(),
}));

describe('ApplicationTab', () => {
  it('localizes access denied copy using the translated tab title', () => {
    useConditionalRBAC.mockReturnValue({ hasAccess: false, isOrgAdmin: false });

    render(
      <IntlProvider locale="en" defaultLocale="en" messages={englishMessages}>
        <ApplicationTab appName="advisor" title="Advisor" />
      </IntlProvider>,
    );

    expect(
      screen.getByText('You do not have access to Advisor'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Contact your organization administrator(s) for more information.',
      ),
    ).toBeInTheDocument();
  });
});

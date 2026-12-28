import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { IntlProvider } from 'react-intl';
import { englishMessages } from '../i18n/catalog';
import InventoryGroups from './InventoryGroups';

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
jest.mock(
  '@redhat-cloud-services/frontend-components-utilities/RBACHook',
  () => ({
    ...jest.requireActual(
      '@redhat-cloud-services/frontend-components-utilities/RBACHook',
    ),
    usePermissionsWithContext: () => ({ hasAccess: true }),
  }),
);
jest.mock('@redhat-cloud-services/frontend-components/useChrome', () => ({
  __esModule: true,
  default: () => ({
    quickStarts: {
      activateQuickstart: () => {},
    },
  }),
}));
jest.mock('../Utilities/useFeatureFlag', () => ({
  __esModule: false,
  default: jest.fn(() => true),
  useFeatureVariant: jest.fn(() => ({
    isEnabled: false,
  })),
}));

describe('workspaces route', () => {
  it('renders header and table wrapper', () => {
    render(
      <IntlProvider locale="en" defaultLocale="en" messages={englishMessages}>
        <InventoryGroups />
      </IntlProvider>,
    );

    screen.getByRole('heading', {
      name: /workspaces/i,
    });
    screen.getByTestId('groups-table-wrapper');
  });

  it('should contain get help expandable', async () => {
    render(
      <IntlProvider locale="en" defaultLocale="en" messages={englishMessages}>
        <InventoryGroups />
      </IntlProvider>,
    );

    await userEvent.click(
      screen.getByText(/help get started with new features/i),
    );
    screen.getByRole('button', {
      name: /create a workspace/i,
    });
    screen.getByRole('button', {
      name: /configure user access for your workspaces/i,
    });
  });
});

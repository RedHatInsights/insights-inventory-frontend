import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { jest, expect, beforeAll } from '@jest/globals';
import '@testing-library/jest-dom';
import HostStalenessCard from './HostStalenessCard';
import { getStore } from '../../store';
import MockAdapter from 'axios-mock-adapter';
import { instance } from '@redhat-cloud-services/frontend-components-utilities/interceptors';
import { TestWrapper } from '../../Utilities/TestingUtilities';
import userEvent from '@testing-library/user-event';
import { IntlProvider } from 'react-intl';
import { englishMessages } from '../../i18n/I18nProvider';

describe('Table Renders', () => {
  beforeAll(() => {
    const mock = new MockAdapter(instance);
    mock.onGet('/api/inventory/v1/account/staleness').reply(200, {
      conventional_time_to_stale: 86400,
      conventional_time_to_stale_warning: 604800,
      conventional_time_to_delete: 1209600,
      id: 'system_default',
    });
    mock.onGet(`/api/inventory/v1/account/staleness/defaults`).reply(200, {
      conventional_time_to_stale: 86400,
      conventional_time_to_stale_warning: 604800,
      conventional_time_to_delete: 1209600,
      id: 'system_default',
    });
  });

  const renderHostStalenessCard = (canModifyHostStaleness = true) => {
    return render(
      <IntlProvider locale="en" messages={englishMessages}>
        <TestWrapper store={getStore()}>
          <HostStalenessCard canModifyHostStaleness={canModifyHostStaleness} />
        </TestWrapper>
      </IntlProvider>,
    );
  };

  it('editing is disabled when edit is not clicked', async () => {
    renderHostStalenessCard();

    // Wait for the component to finish loading
    const menuToggleButtons = await waitFor(() =>
      screen
        .getAllByRole('button')
        .filter((button) => button.classList.contains('pf-v6-c-menu-toggle')),
    );

    menuToggleButtons.forEach((button) => expect(button).toBeDisabled());
  });

  it('disables Edit and dropdowns when the user cannot modify staleness', async () => {
    renderHostStalenessCard(false);

    await screen.findByRole('button', { name: 'Edit' });
    expect(screen.getByRole('button', { name: 'Edit' })).toBeDisabled();

    const menuToggleButtons = screen
      .getAllByRole('button')
      .filter((button) => button.classList.contains('pf-v6-c-menu-toggle'));

    menuToggleButtons.forEach((button) => expect(button).toBeDisabled());
  });

  it('enables staleness editing when edit is clicked', async () => {
    renderHostStalenessCard();

    await screen.findByRole('button', { name: 'Edit' });
    await userEvent.click(screen.getByRole('button', { name: 'Edit' }));

    const menuToggleButtons = await waitFor(() =>
      screen
        .getAllByRole('button')
        .filter((button) => button.classList.contains('pf-v6-c-menu-toggle')),
    );

    menuToggleButtons.forEach((button) => expect(button).toBeEnabled());

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled(),
    );
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Cancel' })).toBeEnabled(),
    );
  });

  jest.setTimeout(10000);
  it('System Staleness Dropdown cant match or be higher than staleness warning dropdown', async () => {
    renderHostStalenessCard();

    await screen.findByRole('button', { name: 'Edit' });
    await userEvent.click(screen.getByRole('button', { name: 'Edit' }));

    const menuToggleButtons = await waitFor(() =>
      screen
        .getAllByRole('button')
        .filter((button) => button.classList.contains('pf-v6-c-menu-toggle')),
    );

    menuToggleButtons.forEach((button) => expect(button).toBeEnabled());
    await userEvent.click(menuToggleButtons[0]);
    const option = screen.getByRole('option', {
      name: /7 days/i,
    });
    await userEvent.click(option);
    expect(
      screen.getByText(/staleness must be before stale warning/i),
    ).toBeInTheDocument();

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled(),
    );
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Cancel' })).toBeEnabled(),
    );
  });

  jest.setTimeout(10000);
  it('System Staleness Warning Dropdown cant match or be higher than staleness deleting dropdown', async () => {
    renderHostStalenessCard();

    await screen.findByRole('button', { name: 'Edit' });
    await userEvent.click(screen.getByRole('button', { name: 'Edit' }));

    const menuToggleButtons = await waitFor(() =>
      screen
        .getAllByRole('button')
        .filter((button) => button.classList.contains('pf-v6-c-menu-toggle')),
    );

    menuToggleButtons.forEach((button) => expect(button).toBeEnabled());
    await userEvent.click(menuToggleButtons[1]);
    const option = screen.getByRole('option', {
      name: /21 days/i,
    });
    await userEvent.click(option);
    expect(
      screen.getByText(/stale warning must be before deletion/i),
    ).toBeInTheDocument();

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled(),
    );
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Cancel' })).toBeEnabled(),
    );
  });

  jest.setTimeout(10000);
  it('Will reset to default', async () => {
    renderHostStalenessCard();

    await screen.findByRole('button', { name: 'Edit' });
    await userEvent.click(screen.getByRole('button', { name: 'Edit' }));

    await userEvent.click(
      screen.getByRole('button', {
        name: /1 day/i,
      }),
    );
    const option1 = screen.getByRole('option', {
      name: /2 days/i,
    });
    await userEvent.click(option1);

    await userEvent.click(
      screen.getByRole('button', {
        name: /7 days/i,
      }),
    );
    const option2 = screen.getByRole('option', {
      name: /6 days/i,
    });
    await userEvent.click(option2);

    await userEvent.click(
      screen.getByRole('button', {
        name: /14 days/i,
      }),
    );
    const option3 = screen.getByRole('option', {
      name: /21 days/i,
    });
    await userEvent.click(option3);

    expect(
      screen.queryByRole('button', { name: /7 days/i }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /2 days/i })).toBeVisible();
    expect(screen.getByRole('button', { name: /6 days/i })).toBeVisible();
    expect(screen.getByRole('button', { name: /21 days/i })).toBeVisible();

    await userEvent.click(
      screen.getByRole('button', {
        name: /reset to default setting/i,
      }),
    );

    expect(
      screen.queryByRole('button', { name: /6 days/i }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /1 day/i })).toBeVisible();
    expect(screen.getByRole('button', { name: /7 days/i })).toBeVisible();
    expect(screen.getByRole('button', { name: /14 days/i })).toBeVisible();
  });
});

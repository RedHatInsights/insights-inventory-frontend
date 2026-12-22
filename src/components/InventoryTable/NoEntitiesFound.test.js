import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { IntlProvider } from 'react-intl';
import { englishMessages } from '../../i18n/I18nProvider';
import NoEntitiesFound from './NoEntitiesFound';

const renderWithIntl = (ui) =>
  render(
    <IntlProvider locale="en" defaultLocale="en" messages={englishMessages}>
      {ui}
    </IntlProvider>,
  );

describe('NoSystemsTable', () => {
  it('should render correctly - no systems', () => {
    renderWithIntl(<NoEntitiesFound />);

    expect(
      screen.getByRole('heading', {
        name: 'No matching systems found',
      }),
    ).toBeVisible();
    expect(
      screen.getByText('To continue, edit your filter settings and try again'),
    ).toBeVisible();
  });

  it('should render correctly - no groups', () => {
    renderWithIntl(<NoEntitiesFound entities="workspaces" />);

    expect(
      screen.getByRole('heading', {
        name: 'No matching workspaces found',
      }),
    ).toBeVisible();
    expect(
      screen.getByText(/to continue, edit your filter settings and try again/i),
    ).toBeVisible();
  });

  it.each([
    ['tags', 'No matching tags found'],
    ['images', 'No matching images found'],
  ])('renders the %s empty-state title', (entities, title) => {
    renderWithIntl(<NoEntitiesFound entities={entities} />);

    expect(screen.getByRole('heading', { name: title })).toBeVisible();
  });

  it('renders link if callback provided', async () => {
    const callback = jest.fn();
    renderWithIntl(<NoEntitiesFound onClearAll={callback} />);

    await userEvent.click(
      screen.getByRole('button', {
        name: 'Clear all filters',
      }),
    );
    expect(callback).toHaveBeenCalled();
  });
});

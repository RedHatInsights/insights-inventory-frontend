import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { IntlProvider } from 'react-intl';
import { englishMessages } from '../../../../i18n/catalog';
import { removeHostsFromGroup } from '../../utils/api';
import RemoveHostsFromGroupModal from '../RemoveHostsFromGroupModal';

jest.mock('react-redux');
jest.mock('../../utils/api');

const renderWithIntl = (element) =>
  render(
    <IntlProvider locale="en" defaultLocale="en" messages={englishMessages}>
      {element}
    </IntlProvider>,
  );

describe('RemoveHostsFromGroupModal', () => {
  const setIsModalOpen = jest.fn();

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('shows correct text, single group', () => {
    renderWithIntl(
      <RemoveHostsFromGroupModal
        isModalOpen
        setIsModalOpen={setIsModalOpen}
        modalState={[{ display_name: 'host-1', groups: [{ name: 'group-1' }] }]}
      />,
    );

    expect(screen.getByTestId('desc')).toHaveTextContent(
      'host-1 will no longer be part of group-1 and its configuration will be impacted.',
    );
  });

  it('shows correct text, more groups', () => {
    renderWithIntl(
      <RemoveHostsFromGroupModal
        isModalOpen
        setIsModalOpen={setIsModalOpen}
        modalState={[
          { display_name: 'host-1', groups: [{ name: 'group-1' }] },
          { display_name: 'host-2', groups: [{ name: 'group-1' }] },
        ]}
      />,
    );

    expect(screen.getByTestId('desc')).toHaveTextContent(
      '2 systems will no longer be part of group-1 and their configuration will be impacted.',
    );
  });

  it('can close the modal', async () => {
    renderWithIntl(
      <RemoveHostsFromGroupModal
        isModalOpen
        setIsModalOpen={setIsModalOpen}
        modalState={[{ display_name: 'host-1', groups: [{ name: 'group-1' }] }]}
      />,
    );

    await userEvent.click(
      screen.getByRole('button', {
        name: /close/i,
      }),
    );

    expect(setIsModalOpen).toHaveBeenCalled();
  });

  it('can cancel the deletion', async () => {
    renderWithIntl(
      <RemoveHostsFromGroupModal
        isModalOpen
        setIsModalOpen={setIsModalOpen}
        modalState={[{ display_name: 'host-1', groups: [{ name: 'group-1' }] }]}
      />,
    );

    await userEvent.click(
      screen.getByRole('button', {
        name: /cancel/i,
      }),
    );

    expect(setIsModalOpen).toHaveBeenCalled();
  });

  it('can remove single group', async () => {
    renderWithIntl(
      <RemoveHostsFromGroupModal
        isModalOpen
        setIsModalOpen={setIsModalOpen}
        modalState={[
          {
            display_name: 'host-1',
            id: 'h1',
            groups: [{ name: 'group-1', id: 'g1' }],
          },
        ]}
      />,
    );

    await userEvent.click(
      screen.getByRole('button', {
        name: /remove/i,
      }),
    );

    expect(removeHostsFromGroup).toHaveBeenCalledWith('g1', ['h1']);
  });

  it('can remove more groups', async () => {
    renderWithIntl(
      <RemoveHostsFromGroupModal
        isModalOpen
        setIsModalOpen={setIsModalOpen}
        modalState={[
          {
            display_name: 'host-1',
            id: 'h1',
            groups: [{ name: 'group-1', id: 'g1' }],
          },
          {
            display_name: 'host-2',
            id: 'h2',
            groups: [{ name: 'group-1', id: 'g1' }],
          },
        ]}
      />,
    );

    await userEvent.click(
      screen.getByRole('button', {
        name: /remove/i,
      }),
    );

    expect(removeHostsFromGroup).toHaveBeenCalledWith('g1', ['h1', 'h2']);
  });
});

import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { getStore } from '../../../../store';
import { TestWrapper } from '../../../../Utilities/TestingUtilities';
import RenameGroupModal from '../RenameGroupModal';
import { validateGroupName } from '../../utils/api';
import userEvent from '@testing-library/user-event';

jest.mock('../../utils/api');

describe('CreateGroupModal', () => {
  it('renders correctly', () => {
    render(
      <TestWrapper store={getStore()}>
        <RenameGroupModal
          isModalOpen={true}
          reloadData={() => console.log('data reloaded')}
          modalState={{ id: '1', name: 'sre-group' }}
        />
      </TestWrapper>,
    );
    expect(
      screen.getByRole('heading', { name: /Rename workspace/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Save/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Cancel/ })).toBeInTheDocument();
  });

  it('revalidates a duplicate name after an intervening rename value', async () => {
    const validationRequests = {};
    validateGroupName.mockImplementation(
      (value) =>
        new Promise((resolve) => {
          validationRequests[value] ??= [];
          validationRequests[value].push(resolve);
        }),
    );

    render(
      <TestWrapper store={getStore()}>
        <RenameGroupModal
          isModalOpen
          reloadData={jest.fn()}
          modalState={{ id: '1', name: 'original' }}
        />
      </TestWrapper>,
    );

    const nameInput = screen.getByRole('textbox');
    const saveButton = screen.getByRole('button', { name: /Save/ });

    fireEvent.change(nameInput, { target: { value: 'duplicate' } });
    await waitFor(() =>
      expect(validateGroupName).toHaveBeenCalledWith('duplicate'),
    );

    fireEvent.change(nameInput, { target: { value: 'valid-new-name' } });
    await waitFor(() =>
      expect(validateGroupName).toHaveBeenCalledWith('valid-new-name'),
    );
    validationRequests['valid-new-name'][0](false);
    validationRequests.duplicate[0](true);
    await waitFor(() => expect(saveButton).toBeEnabled());

    fireEvent.change(nameInput, { target: { value: 'duplicate' } });
    await waitFor(() => expect(validationRequests.duplicate).toHaveLength(2));

    validationRequests.duplicate[1](true);
    await waitFor(() => expect(saveButton).toBeDisabled());
  });

  it('shows the duplicate-name validation before the field is blurred', async () => {
    validateGroupName.mockResolvedValue(true);

    render(
      <TestWrapper store={getStore()}>
        <RenameGroupModal
          isModalOpen
          reloadData={jest.fn()}
          modalState={{ id: '1', name: 'original' }}
        />
      </TestWrapper>,
    );

    const input = screen.getByRole('textbox');
    await userEvent.type(input, 'duplicate');

    expect(
      await screen.findByText('Workspace name already exists'),
    ).toBeVisible();
    expect(input).toHaveFocus();
  });
});

import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { getStore } from '../../../../store';
import { TestWrapper } from '../../../../Utilities/TestingUtilities';

import CreateGroupModal from '../CreateGroupModal';

describe('CreateGroupModal', () => {
  it('renders correctly', () => {
    render(
      <TestWrapper store={getStore()}>
        <CreateGroupModal
          isModalOpen={true}
          reloadData={() => console.log('data reloaded')}
        />
      </TestWrapper>,
    );
    expect(
      screen.getByRole('heading', { name: /Create workspace/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Create/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Cancel/ })).toBeInTheDocument();
  });
});

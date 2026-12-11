import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import React from 'react';
import ListManager, { type ListManagerItem } from './ListManager';

// These tests assert on dnd-kit's per-row drag handles (count and DOM order),
// which no Testing Library query can express.
/* eslint-disable testing-library/no-node-access */

const columns: ListManagerItem[] = [
  {
    key: 'display_name',
    title: 'Name',
    isShownByDefault: true,
    isUntoggleable: true,
  },
  { key: 'updated', title: 'Last check in', isShownByDefault: true },
  { key: 'group', title: 'Workspace', isShownByDefault: true },
];

// dnd-kit marks draggable rows' handles with aria-roledescription="sortable".
const sortableHandlesIn = (listSelector: string) =>
  Array.from(
    document.querySelectorAll(
      `${listSelector} button[aria-roledescription="sortable"]`,
    ),
  );

const listItemsIn = (listSelector: string) =>
  Array.from(document.querySelectorAll(`${listSelector} li`));

describe('ListManager pinned columns', () => {
  it('renders pinned columns as static rows that cannot be dragged', () => {
    render(
      <ListManager
        columns={columns}
        enableDragDrop
        pinnedColumnKeys={['display_name']}
        ouiaId="Test"
      />,
    );

    // The pinned row is fully rendered (label + checkbox)…
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByTestId('column-check-display_name')).toBeInTheDocument();

    // …but only the non-pinned rows receive dnd-kit sortable drag buttons.
    expect(
      sortableHandlesIn('[data-ouia-component-id="Test-column-list"]'),
    ).toHaveLength(2);

    // The pinned row leads the list.
    const items = listItemsIn('[data-ouia-component-id="Test-column-list"]');
    expect(items[0]).toHaveTextContent(/Name/);
  });

  it('keeps every column draggable when no columns are pinned', () => {
    render(<ListManager columns={columns} enableDragDrop ouiaId="Test" />);

    expect(
      sortableHandlesIn('[data-ouia-component-id="Test-column-list"]'),
    ).toHaveLength(3);
  });
});

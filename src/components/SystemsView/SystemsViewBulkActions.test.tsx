import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { IntlProvider } from 'react-intl';
import { expect, jest } from '@jest/globals';
import type { ActionHelpers, ActionSpec } from './actions/types';
import type { SystemsViewItem } from './types';
import type {
  SystemsViewExportConfig,
  SystemsViewExportState,
} from './export/types';
import { englishMessages } from '../../i18n/I18nProvider';

const mockOpenColumnManagementModal = jest.fn();
const mockUseInventoryViewsFeatureFlag = jest.fn(() => false);

jest.mock('./ColumnManagementModalContext', () => ({
  useColumnManagementModalContext: () => ({
    openColumnManagementModal: mockOpenColumnManagementModal,
  }),
}));

jest.mock('./SystemsViewExport', () => ({
  SystemsViewExport: () =>
    React.createElement('div', { 'data-testid': 'systems-view-export' }),
}));

jest.mock('../../Utilities/useInventoryViewsFeatureFlag', () => ({
  __esModule: true,
  default: () => mockUseInventoryViewsFeatureFlag(),
}));

const { SystemsViewBulkActions } =
  require('./SystemsViewBulkActions') as typeof import('./SystemsViewBulkActions');

const selectedSystems: SystemsViewItem[] = [{ id: 'host-1' }, { id: 'host-2' }];

const exportConfig: SystemsViewExportConfig<SystemsViewItem> = {
  onExport: jest.fn(async () => {}),
};

const exportState: SystemsViewExportState<SystemsViewItem> = {
  filters: {},
  customDateRanges: {},
  columns: [],
  sortBy: undefined,
  direction: undefined,
  selectedItems: [],
  total: 0,
};

const actionHelpers: ActionHelpers = {
  invalidateQuery: jest.fn(async () => {}),
  clearSelection: jest.fn(),
};

function createAction(
  overrides: Partial<ActionSpec<SystemsViewItem>> &
    Pick<ActionSpec<SystemsViewItem>, 'id' | 'label'>,
): ActionSpec<SystemsViewItem> {
  return {
    onAction: jest.fn(),
    ...overrides,
  };
}

function renderBulkActions({
  bulkActions = [] as readonly ActionSpec<SystemsViewItem>[],
  selected = selectedSystems,
  activeState = 'active' as const,
  showColumnManagement = true,
  withExportConfig = false,
}: {
  bulkActions?: readonly ActionSpec<SystemsViewItem>[];
  selected?: SystemsViewItem[];
  activeState?: 'loading' | 'error' | 'empty' | 'active';
  showColumnManagement?: boolean;
  withExportConfig?: boolean;
} = {}) {
  return render(
    <IntlProvider locale="en" messages={englishMessages}>
      <SystemsViewBulkActions
        selectedSystems={selected}
        activeState={activeState}
        bulkActions={bulkActions}
        actionHelpers={actionHelpers}
        showColumnManagement={showColumnManagement}
        {...(withExportConfig && { exportConfig, exportState })}
      />
    </IntlProvider>,
  );
}

function getActionsOverflowMenuButton() {
  return screen.getByRole('button', { name: /actions overflow menu/i });
}

describe('SystemsViewBulkActions', () => {
  beforeEach(() => {
    mockOpenColumnManagementModal.mockClear();
    mockUseInventoryViewsFeatureFlag.mockReturnValue(false);
    (actionHelpers.invalidateQuery as jest.Mock).mockClear();
    (actionHelpers.clearSelection as jest.Mock).mockClear();
  });

  it('renders the export menu when an export config is provided', () => {
    renderBulkActions({ withExportConfig: true });

    expect(screen.getByTestId('systems-view-export')).toBeInTheDocument();
  });

  it('does not render the export menu without an export config', () => {
    renderBulkActions();

    expect(screen.queryByTestId('systems-view-export')).not.toBeInTheDocument();
  });

  it('does not render consumer actions when bulkActions is empty', () => {
    renderBulkActions();

    expect(
      screen.queryByRole('button', { name: 'Delete' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /actions overflow menu/i }),
    ).not.toBeInTheDocument();
  });

  it('renders persistent actions as toolbar buttons', () => {
    renderBulkActions({
      bulkActions: [
        createAction({ id: 'move', label: 'Move', isPersistent: true }),
        createAction({ id: 'delete', label: 'Delete', isPersistent: true }),
      ],
    });

    expect(screen.getByRole('button', { name: 'Move' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /actions overflow menu/i }),
    ).not.toBeInTheDocument();
  });

  it('puts non-persistent actions in the overflow menu', async () => {
    renderBulkActions({
      bulkActions: [
        createAction({ id: 'add', label: 'Add to workspace' }),
        createAction({
          id: 'delete',
          label: 'Delete',
          isPersistent: true,
        }),
      ],
    });

    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Add to workspace' }),
    ).not.toBeInTheDocument();

    await userEvent.click(getActionsOverflowMenuButton());

    expect(
      screen.getByRole('menuitem', { name: 'Add to workspace' }),
    ).toBeInTheDocument();
  });

  it('calls onAction with selected items and actionHelpers', async () => {
    const onAction = jest.fn();

    renderBulkActions({
      bulkActions: [
        createAction({
          id: 'delete',
          label: 'Delete',
          isPersistent: true,
          onAction,
        }),
      ],
    });

    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));

    expect(onAction).toHaveBeenCalledWith(selectedSystems, actionHelpers);
  });

  it('disables an action when isDisabled returns true', () => {
    renderBulkActions({
      bulkActions: [
        createAction({
          id: 'delete',
          label: 'Delete',
          isPersistent: true,
          isDisabled: () => true,
        }),
      ],
    });

    expect(screen.getByRole('button', { name: 'Delete' })).toBeDisabled();
  });

  it('disables consumer actions when the table is not in the active state', () => {
    renderBulkActions({
      activeState: 'loading',
      bulkActions: [
        createAction({
          id: 'delete',
          label: 'Delete',
          isPersistent: true,
          isDisabled: () => false,
        }),
      ],
    });

    expect(screen.getByRole('button', { name: 'Delete' })).toBeDisabled();
  });

  it('applies danger styling when isDanger is true', () => {
    renderBulkActions({
      bulkActions: [
        createAction({
          id: 'delete',
          label: 'Delete',
          isPersistent: true,
          isDanger: true,
          variant: 'secondary',
        }),
      ],
    });

    expect(screen.getByRole('button', { name: 'Delete' })).toHaveClass(
      'pf-m-danger',
    );
  });

  it('uses variant from the action definition', () => {
    renderBulkActions({
      bulkActions: [
        createAction({
          id: 'delete',
          label: 'Delete',
          isPersistent: true,
          variant: 'secondary',
        }),
      ],
    });

    expect(screen.getByRole('button', { name: 'Delete' })).toHaveClass(
      'pf-m-secondary',
    );
  });

  it('uses ouiaId from the action definition', () => {
    renderBulkActions({
      bulkActions: [
        createAction({
          id: 'delete',
          label: 'Delete',
          isPersistent: true,
          ouiaId: 'bulk-delete-button',
        }),
      ],
    });

    expect(screen.getByRole('button', { name: 'Delete' })).toHaveAttribute(
      'data-ouia-component-id',
      'bulk-delete-button',
    );
  });

  it('aria-disables a persistent action and shows its tooltip', async () => {
    const user = userEvent.setup();
    const tooltip = jest.fn((_: SystemsViewItem[]) => 'No permission');
    const onAction = jest.fn();

    renderBulkActions({
      bulkActions: [
        createAction({
          id: 'delete',
          label: 'Delete',
          isPersistent: true,
          isDisabled: () => true,
          tooltip,
          onAction,
        }),
      ],
    });

    const deleteButton = screen.getByRole('button', { name: 'Delete' });
    expect(deleteButton).toHaveAttribute('aria-disabled', 'true');
    expect(deleteButton).toBeEnabled();
    expect(tooltip).toHaveBeenCalledWith(selectedSystems);

    await user.hover(deleteButton);
    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      'No permission',
    );

    await user.unhover(deleteButton);
    await user.tab();
    expect(deleteButton).toHaveFocus();
    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      'No permission',
    );

    await user.click(deleteButton);
    expect(onAction).not.toHaveBeenCalled();
  });

  it('shows a tooltip on a non-persistent action', async () => {
    const user = userEvent.setup();
    const onAction = jest.fn();

    renderBulkActions({
      bulkActions: [
        createAction({
          id: 'add',
          label: 'Add to workspace',
          isDisabled: () => true,
          tooltip: () => 'No permission',
          onAction,
        }),
      ],
    });

    await user.click(getActionsOverflowMenuButton());
    const addItem = screen.getByRole('menuitem', { name: 'Add to workspace' });
    expect(addItem).toHaveAttribute('aria-disabled', 'true');
    expect(addItem).toBeEnabled();

    await user.hover(addItem);
    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      'No permission',
    );

    await user.click(addItem);
    expect(onAction).not.toHaveBeenCalled();
  });

  it('renders Manage columns when inventory views are enabled', async () => {
    mockUseInventoryViewsFeatureFlag.mockReturnValue(true);

    renderBulkActions();

    await userEvent.click(getActionsOverflowMenuButton());
    await userEvent.click(
      screen.getByRole('menuitem', { name: 'Manage columns' }),
    );

    expect(mockOpenColumnManagementModal).toHaveBeenCalled();
  });

  it('does not render Manage columns when column management is disabled', () => {
    mockUseInventoryViewsFeatureFlag.mockReturnValue(true);

    renderBulkActions({ showColumnManagement: false });

    expect(
      screen.queryByRole('button', { name: /actions overflow menu/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('menuitem', { name: 'Manage columns' }),
    ).not.toBeInTheDocument();
  });

  it('does not render Manage columns when inventory views are disabled', () => {
    renderBulkActions();

    expect(
      screen.queryByRole('button', { name: /actions overflow menu/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('menuitem', { name: 'Manage columns' }),
    ).not.toBeInTheDocument();
  });
});

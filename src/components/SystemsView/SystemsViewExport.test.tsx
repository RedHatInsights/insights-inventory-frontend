import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { IntlProvider } from 'react-intl';
import { expect, jest } from '@jest/globals';
import type {
  ExportFormat,
  SystemsViewExportConfig,
  SystemsViewExportState,
} from './export/types';
import type { SystemsViewItem } from './types';
import {
  decorateEnglishMessages,
  englishMessages,
} from '../../i18n/I18nProvider';

const mockAddNotification = jest.fn();
const mockRemoveNotification = jest.fn();
let mockNotifications: Array<{ id: string; title: string }> = [];

jest.mock(
  '@redhat-cloud-services/frontend-components-notifications/hooks',
  () => ({
    useNotifications: () => ({
      addNotification: mockAddNotification,
      removeNotification: mockRemoveNotification,
      get notifications() {
        return mockNotifications;
      },
    }),
  }),
);

const { SystemsViewExport } =
  require('./SystemsViewExport') as typeof import('./SystemsViewExport');

const exportState: SystemsViewExportState<SystemsViewItem> = {
  filters: {},
  customDateRanges: {},
  columns: [],
  sortBy: undefined,
  direction: undefined,
  selectedItems: [],
  total: 42,
};

const exportElement = (
  exportConfig: SystemsViewExportConfig<SystemsViewItem>,
  messages = englishMessages,
) => (
  <IntlProvider locale="en" defaultLocale="en" messages={messages}>
    <SystemsViewExport exportConfig={exportConfig} exportState={exportState} />
  </IntlProvider>
);

const renderExport = (
  exportConfig: SystemsViewExportConfig<SystemsViewItem>,
  messages = englishMessages,
) => render(exportElement(exportConfig, messages));

const openMenu = async (label = 'Export') => {
  await userEvent.click(screen.getByRole('button', { name: label }));
};

describe('SystemsViewExport', () => {
  beforeEach(() => {
    mockAddNotification.mockClear();
    mockRemoveNotification.mockClear();
    mockNotifications = [];
  });

  it('renders the default menu item labels', async () => {
    const onExport = jest.fn(async () => {});
    renderExport({ onExport });

    await openMenu();

    expect(screen.getByText('Export to CSV')).toBeInTheDocument();
    expect(screen.getByText('Export to JSON')).toBeInTheDocument();
  });

  it('decorates export menu labels and toast copy in i18n QA mode', async () => {
    const onExport = jest.fn(async () => {});
    renderExport({ onExport }, decorateEnglishMessages(englishMessages));

    await openMenu('@@@ Export @@@');
    expect(screen.getByText('@@@ Export to CSV @@@')).toBeInTheDocument();
    expect(screen.getByText('@@@ Export to JSON @@@')).toBeInTheDocument();

    await userEvent.click(screen.getByText('@@@ Export to CSV @@@'));

    await waitFor(() =>
      expect(mockAddNotification).toHaveBeenCalledWith(
        expect.objectContaining({
          title: '@@@ Preparing export @@@',
          description:
            '@@@ Once complete, your download will start automatically. @@@',
        }),
      ),
    );
    await waitFor(() =>
      expect(mockAddNotification).toHaveBeenCalledWith(
        expect.objectContaining({ title: '@@@ Downloading export @@@' }),
      ),
    );
  });

  it('decorates export failure feedback in i18n QA mode', async () => {
    const onExport = jest.fn(async () => {
      throw new Error('export failed');
    });
    renderExport({ onExport }, decorateEnglishMessages(englishMessages));

    await openMenu('@@@ Export @@@');
    await userEvent.click(screen.getByText('@@@ Export to CSV @@@'));

    await waitFor(() =>
      expect(mockAddNotification).toHaveBeenCalledWith(
        expect.objectContaining({
          title: '@@@ Couldn’t download export @@@',
          description: '@@@ Reinitiate this export to try again. @@@',
        }),
      ),
    );
  });

  it('honors custom menu item labels', async () => {
    const onExport = jest.fn(async () => {});
    renderExport({
      onExport,
      itemTexts: { csv: 'Download CSV' },
    });

    await openMenu();

    expect(screen.getByText('Download CSV')).toBeInTheDocument();
    expect(screen.getByText('Export to JSON')).toBeInTheDocument();
  });

  it('calls onExport with the format and table state', async () => {
    const onExport = jest.fn(
      async (
        _format: ExportFormat,
        _state: SystemsViewExportState<SystemsViewItem>,
      ) => {},
    );
    renderExport({ onExport });

    await openMenu();
    await userEvent.click(screen.getByText('Export to CSV'));

    await waitFor(() => expect(onExport).toHaveBeenCalled());
    expect(onExport).toHaveBeenCalledWith('csv', exportState);
  });

  it('shows the preparing and success toasts around onExport', async () => {
    const onExport = jest.fn(async () => {});
    renderExport({ onExport });

    await openMenu();
    await userEvent.click(screen.getByText('Export to JSON'));

    await waitFor(() =>
      expect(mockAddNotification).toHaveBeenCalledWith(
        expect.objectContaining({
          variant: 'info',
          title: 'Preparing export',
        }),
      ),
    );
    await waitFor(() =>
      expect(mockAddNotification).toHaveBeenCalledWith(
        expect.objectContaining({
          variant: 'success',
          title: 'Downloading export',
        }),
      ),
    );
  });

  it('replaces a previous export toast instead of stacking', async () => {
    mockNotifications = [
      { id: 'old-export-toast', title: 'Preparing export' },
      { id: 'unrelated-toast', title: 'Something else' },
    ];
    const onExport = jest.fn(async () => {});
    renderExport({ onExport });

    await openMenu();
    await userEvent.click(screen.getByText('Export to JSON'));

    await waitFor(() =>
      expect(mockRemoveNotification).toHaveBeenCalledWith('old-export-toast'),
    );
    expect(mockRemoveNotification).not.toHaveBeenCalledWith('unrelated-toast');
  });

  it('removes the pending toast and reports nothing when unmounted mid-export', async () => {
    // The request hook resolves quietly when its host unmounts mid-poll —
    // fulfillment must not be reported as a completed download.
    let resolveExport: (() => void) | undefined;
    const onExport = jest.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveExport = resolve;
        }),
    );
    const { rerender, unmount } = renderExport({ onExport });

    await openMenu();
    await userEvent.click(screen.getByText('Export to CSV'));

    await waitFor(() =>
      expect(mockAddNotification).toHaveBeenCalledWith(
        expect.objectContaining({
          variant: 'info',
          title: 'Preparing export',
        }),
      ),
    );

    // The toast now exists in the (global) notification store; the user
    // navigates away, unmounting the table.
    mockNotifications = [{ id: 'preparing-toast', title: 'Preparing export' }];
    rerender(exportElement({ onExport }));
    unmount();

    // The pending toast promising an automatic download is swept…
    expect(mockRemoveNotification).toHaveBeenCalledWith('preparing-toast');

    // …and the export resolving afterwards reports no success.
    await act(async () => {
      resolveExport?.();
    });
    expect(mockAddNotification).not.toHaveBeenCalledWith(
      expect.objectContaining({
        variant: 'success',
        title: 'Downloading export',
      }),
    );
  });

  it('shows the failure toast when onExport rejects', async () => {
    const onExport = jest.fn(async () => {
      throw new Error('export failed');
    });
    renderExport({ onExport });

    await openMenu();
    await userEvent.click(screen.getByText('Export to CSV'));

    await waitFor(() =>
      expect(mockAddNotification).toHaveBeenCalledWith(
        expect.objectContaining({
          variant: 'danger',
          title: 'Couldn’t download export',
        }),
      ),
    );
  });

  it('disables the menu items while an export is in flight', async () => {
    let resolveExport: () => void = () => {};
    const onExport = jest.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveExport = resolve;
        }),
    );
    renderExport({ onExport });

    await openMenu();
    await userEvent.click(screen.getByText('Export to CSV'));

    // Clicking the other format while the export is still in flight must not
    // start a second export.
    await openMenu();
    await userEvent.click(screen.getByText('Export to JSON'));
    expect(onExport).toHaveBeenCalledTimes(1);

    resolveExport();
    await waitFor(() =>
      expect(mockAddNotification).toHaveBeenCalledWith(
        expect.objectContaining({ variant: 'success' }),
      ),
    );
  });
});

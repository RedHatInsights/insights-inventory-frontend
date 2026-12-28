import '@testing-library/jest-dom';
import { act, renderHook, waitFor } from '@testing-library/react';
import { expect, jest } from '@jest/globals';
import React from 'react';
import {
  TestWrapper,
  createTestQueryClient,
} from '../../../Utilities/TestingUtilities';
import {
  decorateEnglishMessages,
  englishMessages,
} from '../../../i18n/I18nProvider';
import type { System } from '../../InventoryViews/hostsQueryOptions';

const mockAddNotification = jest.fn();
const mockDeleteSystemsById = jest.fn<(...args: unknown[]) => Promise<void>>();
const mockPatchHostById = jest.fn<(...args: unknown[]) => Promise<void>>();

jest.mock(
  '@redhat-cloud-services/frontend-components-notifications/hooks',
  () => ({ useAddNotification: () => mockAddNotification }),
);

jest.mock('../../InventoryTable/utils/api', () => ({
  deleteSystemsById: (...args: unknown[]) => mockDeleteSystemsById(...args),
}));

jest.mock('../../../api/hostInventoryApiTyped', () => ({
  patchHostById: (...args: unknown[]) => mockPatchHostById(...args),
}));

const { useDeleteSystemsMutation } =
  require('./useDeleteSystemsMutation') as typeof import('./useDeleteSystemsMutation');
const { usePatchSystemsMutation } =
  require('./usePatchSystemsMutation') as typeof import('./usePatchSystemsMutation');

const createWrapper = () => {
  const client = createTestQueryClient();
  const messages = decorateEnglishMessages(englishMessages);
  function DecoratedTestWrapper({ children }: { children: React.ReactNode }) {
    return (
      <TestWrapper client={client} messages={messages}>
        {children}
      </TestWrapper>
    );
  }
  return DecoratedTestWrapper;
};

describe('SystemsView mutation notifications', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockDeleteSystemsById.mockResolvedValue(undefined);
    mockPatchHostById.mockResolvedValue(undefined);
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('decorates delete notification copy and formats a plural system count', async () => {
    const systems = [
      { id: 'host-1', display_name: 'web-01' },
      { id: 'host-2', display_name: 'web-02' },
    ] as System[];
    const { result } = renderHook(
      () =>
        useDeleteSystemsMutation({
          systems,
          onInvalidate: jest.fn(async () => {}),
        }),
      { wrapper: createWrapper() },
    );

    act(() => result.current.onDeleteConfirm());

    await waitFor(() => expect(mockAddNotification).toHaveBeenCalledTimes(2));
    expect(mockAddNotification).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        title: '@@@ Delete operation initiated @@@',
        description: '@@@ Removal of 2 systems started. @@@',
      }),
    );
    expect(mockAddNotification).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        title: '@@@ Delete operation finished @@@',
        description: '@@@ 2 systems have been successfully removed. @@@',
      }),
    );
  });

  it('decorates display-name edit feedback while keeping the new name as data', async () => {
    const systems = [{ id: 'host-1', display_name: 'web-01' }] as System[];
    const { result } = renderHook(
      () =>
        usePatchSystemsMutation({
          systems,
          onInvalidate: jest.fn(async () => {}),
        }),
      { wrapper: createWrapper() },
    );

    act(() => result.current.onPatchConfirm('web-production'));

    await waitFor(() => expect(mockAddNotification).toHaveBeenCalledTimes(2));
    expect(mockAddNotification).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        title: '@@@ Edit display name operation initiated @@@',
        description: '@@@ Edit of web-01 started. @@@',
      }),
    );
    expect(mockAddNotification).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        title: '@@@ Edit display name operation finished @@@',
        description: '@@@ Display name has been changed to web-production @@@',
      }),
    );
  });

  it('decorates display-name edit failure feedback', async () => {
    mockPatchHostById.mockRejectedValue(new Error('patch failed'));
    const systems = [{ id: 'host-1', display_name: 'web-01' }] as System[];
    const { result } = renderHook(
      () =>
        usePatchSystemsMutation({
          systems,
          onInvalidate: jest.fn(async () => {}),
        }),
      { wrapper: createWrapper() },
    );

    act(() => result.current.onPatchConfirm('web-production'));

    await waitFor(() => expect(mockAddNotification).toHaveBeenCalledTimes(2));
    expect(mockAddNotification).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        title: '@@@ Display name failed to be changed @@@',
        description:
          '@@@ There was an error processing the request. Please try again. @@@',
      }),
    );
  });

  it('decorates the delete failure fallback when the API has no detail', async () => {
    mockDeleteSystemsById.mockRejectedValue(new Error('delete failed'));
    const systems = [{ id: 'host-1', display_name: 'web-01' }] as System[];
    const { result } = renderHook(
      () =>
        useDeleteSystemsMutation({
          systems,
          onInvalidate: jest.fn(async () => {}),
        }),
      { wrapper: createWrapper() },
    );

    act(() => result.current.onDeleteConfirm());

    await waitFor(() => expect(mockAddNotification).toHaveBeenCalledTimes(2));
    expect(mockAddNotification).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        title: '@@@ System(s) failed to be removed from Inventory @@@',
        description:
          '@@@ There was an error processing the request. Please try again. @@@',
      }),
    );
  });

  it('decorates the empty-selection warning for delete and patch', () => {
    const wrapper = createWrapper();
    const { result: deleteResult } = renderHook(
      () =>
        useDeleteSystemsMutation({
          systems: [],
          onInvalidate: jest.fn(async () => {}),
        }),
      { wrapper },
    );
    const { result: patchResult } = renderHook(
      () =>
        usePatchSystemsMutation({
          systems: [],
          onInvalidate: jest.fn(async () => {}),
        }),
      { wrapper },
    );

    act(() => {
      deleteResult.current.onDeleteConfirm();
      patchResult.current.onPatchConfirm('web-02');
    });

    expect(mockAddNotification).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        title: '@@@ No systems selected @@@',
        description: '@@@ Please select at least one system to delete. @@@',
      }),
    );
    expect(mockAddNotification).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        title: '@@@ No systems selected @@@',
        description: '@@@ Please select at least one system to patch. @@@',
      }),
    );
  });
});

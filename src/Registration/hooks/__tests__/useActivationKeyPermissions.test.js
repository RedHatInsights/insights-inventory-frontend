/**
 * @jest-environment jsdom
 */
import { renderHook, waitFor } from '@testing-library/react';
import { useActivationKeyPermissions } from '../useActivationKeyPermissions';

const mockGetUserPermissions = jest.fn();

jest.mock('@redhat-cloud-services/frontend-components/useChrome', () => ({
  __esModule: true,
  default: () => ({
    getUserPermissions: (...args) => mockGetUserPermissions(...args),
  }),
}));

const accessResponse = (permissions) =>
  permissions.map((permission) => ({ permission, resourceDefinitions: [] }));

const scopedAccessResponse = (permissions) =>
  permissions.map((permission, index) => ({
    permission,
    resourceDefinitions: [
      {
        attributeFilter: {
          key: 'activation_key.name',
          operation: 'equal',
          value: `scoped-key-${index}`,
        },
      },
    ],
  }));

describe('useActivationKeyPermissions', () => {
  beforeEach(() => {
    mockGetUserPermissions.mockReset();
  });

  const renderAndSettle = async () => {
    const view = renderHook(() => useActivationKeyPermissions());
    await waitFor(() => expect(view.result.current.isLoading).toBe(false));
    return view;
  };

  it('queries permissions for the config-manager application', async () => {
    mockGetUserPermissions.mockResolvedValue(accessResponse([]));

    await renderAndSettle();

    expect(mockGetUserPermissions).toHaveBeenCalledWith('config-manager');
  });

  it('grants access for granular activation key permissions', async () => {
    mockGetUserPermissions.mockResolvedValue(
      accessResponse([
        'config-manager:activation_keys:read',
        'config-manager:activation_keys:write',
      ]),
    );

    const { result } = await renderAndSettle();

    expect(result.current.data).toEqual({
      canReadActivationKeys: true,
      canWriteActivationKeys: true,
    });
  });

  it('grants access for the activation_keys verb wildcard', async () => {
    mockGetUserPermissions.mockResolvedValue(
      accessResponse(['config-manager:activation_keys:*']),
    );

    const { result } = await renderAndSettle();

    expect(result.current.data).toEqual({
      canReadActivationKeys: true,
      canWriteActivationKeys: true,
    });
  });

  it('grants access for org admins holding only the config-manager:*:* wildcard', async () => {
    mockGetUserPermissions.mockResolvedValue(
      accessResponse(['config-manager:*:*']),
    );

    const { result } = await renderAndSettle();

    expect(result.current.data).toEqual({
      canReadActivationKeys: true,
      canWriteActivationKeys: true,
    });
  });

  it('grants access for org admins holding only the global *:*:* wildcard', async () => {
    mockGetUserPermissions.mockResolvedValue(accessResponse(['*:*:*']));

    const { result } = await renderAndSettle();

    expect(result.current.data).toEqual({
      canReadActivationKeys: true,
      canWriteActivationKeys: true,
    });
  });

  it('grants only the matching verb for granular permissions', async () => {
    mockGetUserPermissions.mockResolvedValue(
      accessResponse(['config-manager:activation_keys:read']),
    );

    const { result } = await renderAndSettle();

    expect(result.current.data).toEqual({
      canReadActivationKeys: true,
      canWriteActivationKeys: false,
    });
  });

  it('grants only the matching verb for app-wide action wildcards', async () => {
    mockGetUserPermissions.mockResolvedValue(
      accessResponse(['config-manager:*:read']),
    );

    const { result } = await renderAndSettle();

    expect(result.current.data).toEqual({
      canReadActivationKeys: true,
      canWriteActivationKeys: false,
    });
  });

  it('grants only the matching verb for app-wide write wildcards', async () => {
    mockGetUserPermissions.mockResolvedValue(
      accessResponse(['config-manager:*:write']),
    );

    const { result } = await renderAndSettle();

    expect(result.current.data).toEqual({
      canReadActivationKeys: false,
      canWriteActivationKeys: true,
    });
  });

  it('denies access for wildcard grants scoped by resource definitions', async () => {
    mockGetUserPermissions.mockResolvedValue(
      scopedAccessResponse(['config-manager:*:*', '*:*:*']),
    );

    const { result } = await renderAndSettle();

    expect(result.current.data).toEqual({
      canReadActivationKeys: false,
      canWriteActivationKeys: false,
    });
  });

  it('denies access for granular grants scoped by resource definitions', async () => {
    mockGetUserPermissions.mockResolvedValue(
      scopedAccessResponse([
        'config-manager:activation_keys:read',
        'config-manager:activation_keys:write',
      ]),
    );

    const { result } = await renderAndSettle();

    expect(result.current.data).toEqual({
      canReadActivationKeys: false,
      canWriteActivationKeys: false,
    });
  });

  it('denies access for unrelated permissions', async () => {
    mockGetUserPermissions.mockResolvedValue(
      accessResponse(['config-manager:some-other-resource:read']),
    );

    const { result } = await renderAndSettle();

    expect(result.current.data).toEqual({
      canReadActivationKeys: false,
      canWriteActivationKeys: false,
    });
  });

  it('exposes fetch errors', async () => {
    mockGetUserPermissions.mockRejectedValue(new Error('RBAC unavailable'));

    const { result } = await renderAndSettle();

    expect(result.current.error).toBeInstanceOf(Error);
    expect(result.current.data).toBeNull();
  });
});

import { useEffect, useState } from 'react';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';

const hasUnscopedGrant = (rawPermissions, app, resource, action) =>
  rawPermissions.some((rawPermission) => {
    // Grants with resource definitions are scoped to specific resources,
    // so they cannot be treated as unrestricted access.
    if (rawPermission.resourceDefinitions?.length > 0) {
      return false;
    }

    const [grantedApp, grantedResource, grantedAction] =
      rawPermission.permission.split(':');

    return (
      (grantedApp === app || grantedApp === '*') &&
      (grantedResource === resource || grantedResource === '*') &&
      (grantedAction === action || grantedAction === '*')
    );
  });

const useActivationKeyPermissions = () => {
  const chrome = useChrome();
  const [permissions, setPermissions] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPermissions = async () => {
      try {
        setIsLoading(true);
        const rawPermissions =
          await chrome.getUserPermissions('config-manager');

        const permissions = {
          canReadActivationKeys: hasUnscopedGrant(
            rawPermissions,
            'config-manager',
            'activation_keys',
            'read',
          ),
          canWriteActivationKeys: hasUnscopedGrant(
            rawPermissions,
            'config-manager',
            'activation_keys',
            'write',
          ),
        };

        setPermissions(permissions);
      } catch (err) {
        setError(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPermissions();
  }, []); // Only run once on mount

  return { data: permissions, isLoading, error };
};

export { useActivationKeyPermissions };

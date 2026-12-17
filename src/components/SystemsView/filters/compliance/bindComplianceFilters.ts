import type {
  ApiHostViewsGetHostViewsParams,
  ApiHostViewsGetHostViewsPolicyAssignmentEnum,
} from '@redhat-cloud-services/host-inventory-client/ApiHostViewsGetHostViews';
import { complianceLastScanKeysToApiParams } from '../../../InventoryViews/utils/complianceLastScanKeysToApiParams';
import type { FilterCatalog } from '../catalog';
import type { BoundFilter, LastSeenSelectValue } from '../types';
import {
  complianceLastScanSpec,
  policyAssignmentSpec,
} from './filterDefinitions';

/**
 * Compliance app-data filters bound to `/hosts/views` `updateFilterParams`.
 *  @param catalog - Shared filter catalog of named factories
 *  @returns       Bound Compliance filters in toolbar order
 */
export const bindComplianceFilters = (
  catalog: FilterCatalog,
): BoundFilter<ApiHostViewsGetHostViewsParams>[] => [
  catalog.custom(policyAssignmentSpec, {
    updateFilterParams: (params, value: string[]) => ({
      ...params,
      ...(value?.length && {
        policyAssignment:
          value as ApiHostViewsGetHostViewsPolicyAssignmentEnum[],
      }),
    }),
  }),
  catalog.custom<ApiHostViewsGetHostViewsParams, LastSeenSelectValue>(
    complianceLastScanSpec,
    {
      updateFilterParams: (params, value) => ({
        ...params,
        ...(complianceLastScanKeysToApiParams(value.key, value.range) ?? {}),
      }),
    },
  ),
];

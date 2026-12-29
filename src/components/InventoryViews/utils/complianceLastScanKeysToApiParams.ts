import type { ApiHostViewsGetHostViewsParams } from '@redhat-cloud-services/host-inventory-client/ApiHostViewsGetHostViews';
import type { DateRangeValue } from '../../SystemsView/types';
import {
  resolveDateRangeBounds,
  type DateRangeKey,
} from '../../SystemsView/constants';

/**
 * Maps toolbar compliance last-scan key (+ in-memory custom range) to host-views API params.
 * Reuses the Last seen presets — same relative-date buckets, a different bound field.
 *
 *  @param lastScan            - Selected option key from the Compliance Last scan filter, or empty when cleared.
 *  @param lastScanCustomRange - Start/end ISO strings when `custom` is selected.
 *  @returns                   `complianceLastScanStart` / `complianceLastScanEnd` fragment, or `null` when no effective range.
 */
export const complianceLastScanKeysToApiParams = (
  lastScan: DateRangeKey | '',
  lastScanCustomRange: DateRangeValue,
): Pick<
  ApiHostViewsGetHostViewsParams,
  'complianceLastScanStart' | 'complianceLastScanEnd'
> | null => {
  if (!lastScan) {
    return null;
  }

  if (lastScan === 'custom') {
    const start = lastScanCustomRange?.start;
    const end = lastScanCustomRange?.end;
    if (!start && !end) {
      return null;
    }
    return {
      ...(start && { complianceLastScanStart: start }),
      ...(end && { complianceLastScanEnd: end }),
    };
  }

  const { start, end } = resolveDateRangeBounds(lastScan);
  if (start === undefined && end === undefined) {
    return null;
  }
  return {
    ...(start !== undefined && { complianceLastScanStart: start }),
    ...(end !== undefined && { complianceLastScanEnd: end }),
  };
};

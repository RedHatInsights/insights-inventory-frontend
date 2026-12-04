import type { ApiHostViewsGetHostViewsParams } from '@redhat-cloud-services/host-inventory-client/ApiHostViewsGetHostViews';
import type { LastScanCustomRange } from '../../SystemsView/types';
import {
  resolveLastSeenBounds,
  type LastSeenKey,
} from '../../SystemsView/constants';

/**
 * Maps the Malware last-scan key (+ in-memory custom range) to host views API params.
 * Shares the Last seen preset keys and bounds, writing them to the malware
 * `last_scan_start` / `last_scan_end` window instead of `last_check_in`.
 *
 *  @param lastScan            - Selected option key from the Last scan filter, or empty when cleared.
 *  @param lastScanCustomRange - Start/end ISO strings when `custom` is selected.
 *  @returns                   `lastScanStart` / `lastScanEnd` fragment, or `null` when no effective range.
 */
export const lastScanKeysToApiParams = (
  lastScan: LastSeenKey | '',
  lastScanCustomRange: LastScanCustomRange,
): Pick<
  ApiHostViewsGetHostViewsParams,
  'lastScanStart' | 'lastScanEnd'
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
      ...(start && { lastScanStart: start }),
      ...(end && { lastScanEnd: end }),
    };
  }

  const { start, end } = resolveLastSeenBounds(lastScan);
  if (start === undefined && end === undefined) {
    return null;
  }
  return {
    ...(start !== undefined && { lastScanStart: start }),
    ...(end !== undefined && { lastScanEnd: end }),
  };
};

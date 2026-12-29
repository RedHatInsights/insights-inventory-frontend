import type { ViewConfiguration } from '../../../api/inventoryViewsApi';
import {
  buildSystemProfileFilters,
  type SystemProfileFilter,
} from './buildSystemProfileFilters';
import { serializeOperatingSystemFilterValue } from '../../SystemsView/utils/operatingSystemSelectOptions';
import { resolveDateRangeKeyFromBounds } from '../../SystemsView/constants';
import type {
  CustomDateRanges,
  DateRangeValue,
  SystemsViewFilterState,
} from '../../SystemsView/types';
import type { HostFilters } from '@redhat-cloud-services/host-inventory-client';
import { buildHostFilters } from './buildHostFilters';

type ViewFilters = NonNullable<ViewConfiguration['filters']>;

const IMAGE_HOST_TYPES = ['bootc', 'edge'] as const;

const parseHostTypeFilter = (hostType: unknown): string[] | undefined => {
  const eq = (hostType as { eq?: string | string[] })?.eq;
  if (!eq) return undefined;
  const values = Array.isArray(eq) ? eq : [eq];
  const result: string[] = [];
  if (values.includes('conventional')) result.push('conventional');
  if (
    values.some((v) =>
      IMAGE_HOST_TYPES.includes(v as (typeof IMAGE_HOST_TYPES)[number]),
    )
  )
    result.push('image');
  return result.length > 0 ? result : undefined;
};

/**
 * Converts flat toolbar filter state into the nested backend format
 * for ViewConfiguration.filters. Supports system_profile filters
 * (operating_system, workloads), host-level filters
 * (hostname_or_id, staleness, tags, registered_with, workspace_id, system_type,
 * last_check_in dates), and app-specific filters (recommendationSeverity,
 * incidentStatus, cveSeverity, knownExploit, securityRule,
 * installableAdvisoryType, template, lastScanResult, last_scan dates,
 * policyAssignment, and compliance_last_scan dates).
 *
 *  @param filters          - Toolbar filter state
 *  @param customDateRanges - Every date filter's custom range, keyed by `filterId`.
 *                          Get from DataViewFiltersContext.customDateRanges in SystemsView.
 *  @returns                ViewConfiguration filters object or undefined when empty
 */
export const buildViewConfigFilters = (
  filters: SystemsViewFilterState,
  customDateRanges?: CustomDateRanges,
): ViewFilters | undefined => {
  const systemProfile = buildSystemProfileFilters(filters);
  const hostFilters = buildHostFilters(filters, customDateRanges);

  const combined: Record<string, unknown> = {
    ...(systemProfile ?? {}),
  };

  const result: Record<string, unknown> = {
    ...(Object.keys(combined).length > 0 ? { system_profile: combined } : {}),
    ...(hostFilters ? { host: hostFilters } : {}),
  };

  if (Object.keys(result).length === 0) return undefined;
  return result as unknown as ViewFilters;
};

/**
 * Converts the nested backend ViewConfiguration.filters back into
 * a flat toolbar filter state.
 *  @param viewFilters - ViewConfiguration filters to parse
 *  @returns           Toolbar values keyed by filterId, or undefined when empty
 */
export const parseViewConfigFilters = (
  viewFilters: ViewFilters | undefined,
): SystemsViewFilterState | undefined => {
  if (!viewFilters || Object.keys(viewFilters).length === 0) return undefined;

  const raw = viewFilters as unknown as Record<string, unknown>;
  const systemProfile = raw.system_profile as
    (SystemProfileFilter & { host_type?: unknown }) | undefined;
  const hostFilters = raw.host as HostFilters | undefined;

  const result: SystemsViewFilterState = {};

  if (systemProfile) {
    if (systemProfile.operating_system) {
      const tokens: string[] = [];
      for (const [osName, osValue] of Object.entries(
        systemProfile.operating_system,
      )) {
        const versions = (osValue as { version?: { eq?: string[] } })?.version
          ?.eq;
        if (versions) {
          for (const v of versions) {
            tokens.push(serializeOperatingSystemFilterValue(osName, v));
          }
        }
      }
      if (tokens.length) result.operating_system = tokens;
    }

    if (systemProfile.workloads) {
      result.workloads = Object.keys(systemProfile.workloads);
    }

    if (systemProfile.host_type) {
      const systemTypes = parseHostTypeFilter(systemProfile.host_type);
      if (systemTypes?.length) result.system_type = systemTypes;
    }
  }

  if (hostFilters) {
    if (hostFilters.hostname_or_id) {
      result.hostname_or_id = hostFilters.hostname_or_id;
    }

    if (hostFilters.staleness?.length) {
      result.status = hostFilters.staleness;
    }

    if (hostFilters.registered_with?.length) {
      result.source = hostFilters.registered_with;
    }

    if (hostFilters.tags?.length) {
      result.tags = hostFilters.tags;
    }

    // Prefer workspace_id (UUID-matched, what the table and new saves use).
    // Fall back to workspace_name for views saved before the split — the
    // frontend has always written workspace UUIDs there.
    const workspaceIds = hostFilters.workspace_id ?? hostFilters.workspace_name;
    if (workspaceIds?.length) {
      result.group_id = workspaceIds;
    }

    if (hostFilters.system_type?.length) {
      const systemTypes = parseHostTypeFilter({
        eq: hostFilters.system_type,
      });
      if (systemTypes?.length) result.system_type = systemTypes;
    }

    if (hostFilters.recommendation_severity?.length) {
      result.recommendation_severity = hostFilters.recommendation_severity;
    }

    if (hostFilters.incident_status?.length) {
      result.incident_status = hostFilters.incident_status;
    }

    if (hostFilters.cve_severity?.length) {
      result.cve_severity = hostFilters.cve_severity;
    }

    if (hostFilters.known_exploit?.length) {
      result.known_exploit = hostFilters.known_exploit;
    }

    if (hostFilters.security_rule?.length) {
      result.security_rule = hostFilters.security_rule;
    }

    if (hostFilters.installable_advisory_type?.length) {
      result.installable_advisory_type = hostFilters.installable_advisory_type;
    }

    if (hostFilters.template) {
      result.template = [hostFilters.template];
    }

    const lastSeenKey = resolveDateRangeKeyFromBounds(
      hostFilters.last_check_in_start,
      hostFilters.last_check_in_end,
    );
    if (lastSeenKey) {
      result.last_seen = lastSeenKey;
    }

    if (hostFilters.last_scan_result?.length) {
      result.last_scan_result = hostFilters.last_scan_result;
    }

    const lastScanKey = resolveDateRangeKeyFromBounds(
      hostFilters.last_scan_start,
      hostFilters.last_scan_end,
    );
    if (lastScanKey) {
      result.last_scan = lastScanKey;
    }

    if (hostFilters.policy_assignment?.length) {
      result.policy_assignment = hostFilters.policy_assignment;
    }

    const complianceLastScanKey = resolveDateRangeKeyFromBounds(
      hostFilters.compliance_last_scan_start,
      hostFilters.compliance_last_scan_end,
    );
    if (complianceLastScanKey) {
      result.compliance_last_scan = complianceLastScanKey;
    }
  }

  return Object.keys(result).length > 0 ? result : undefined;
};

/**
 * Extracts every date filter's custom range from a saved view configuration so it
 * can seed DataViewFiltersProvider's in-memory `customDateRanges` state. Pairs
 * with parseViewConfigFilters, which restores the `custom` preset key for each.
 *  @param viewFilters - ViewConfiguration filters to parse
 *  @returns           Custom ranges keyed by `filterId`, omitting filters with no saved custom bounds
 */
export const parseViewConfigCustomDateRanges = (
  viewFilters: ViewFilters | undefined,
): CustomDateRanges => {
  const hostFilters = viewFilters?.host;
  if (!hostFilters) return {};

  const result: Record<string, DateRangeValue> = {};

  if (
    resolveDateRangeKeyFromBounds(
      hostFilters.last_check_in_start,
      hostFilters.last_check_in_end,
    ) === 'custom'
  ) {
    result.last_seen = {
      start: hostFilters.last_check_in_start,
      end: hostFilters.last_check_in_end,
    };
  }

  if (
    resolveDateRangeKeyFromBounds(
      hostFilters.last_scan_start,
      hostFilters.last_scan_end,
    ) === 'custom'
  ) {
    result.last_scan = {
      start: hostFilters.last_scan_start,
      end: hostFilters.last_scan_end,
    };
  }

  if (
    resolveDateRangeKeyFromBounds(
      hostFilters.compliance_last_scan_start,
      hostFilters.compliance_last_scan_end,
    ) === 'custom'
  ) {
    result.compliance_last_scan = {
      start: hostFilters.compliance_last_scan_start,
      end: hostFilters.compliance_last_scan_end,
    };
  }

  return result;
};

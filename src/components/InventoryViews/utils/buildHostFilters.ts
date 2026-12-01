import {
  HostFiltersSystemTypeEnum,
  type HostFilters,
  type HostFiltersCveSeverityEnum,
  type HostFiltersIncidentStatusEnum,
  type HostFiltersInstallableAdvisoryTypeEnum,
  type HostFiltersKnownExploitEnum,
  type HostFiltersLastScanResultEnum,
  type HostFiltersRecommendationSeverityEnum,
  type HostFiltersSecurityRuleEnum,
  type HostFiltersTemplateEnum,
} from '@redhat-cloud-services/host-inventory-client';
import { normalizeLastSeenFilterValue } from '../../SystemsView/constants';
import type {
  LastScanCustomRange,
  LastSeenCustomRange,
  SystemsViewFilterState,
} from '../../SystemsView/types';
import { lastSeenKeysToApiParams } from './lastSeenKeysToApiParams';
import { lastScanKeysToApiParams } from './lastScanKeysToApiParams';
import { buildSystemType } from './buildSystemType';

const asStringList = (value: unknown): string[] =>
  Array.isArray(value) ? value.map(String) : [];

/**
 * Maps flat toolbar host-level filters to the nested `host` HostFilters block of a
 * view configuration.
 *
 * Covers hostname_or_id, staleness, registered_with, tags, workspace_id,
 * system_type, the last_check_in date range derived from the Last seen selection,
 * alongside app-specific filters (recommendationSeverity, incidentStatus, cveSeverity,
 * knownExploit, securityRule, installableAdvisoryType, template).
 *
 *  @param filters             - Toolbar filter state for host-level filters
 *  @param lastSeenCustomRange - Custom date range when `last_seen` is 'custom'.
 *                             Get from DataViewFiltersContext.lastSeenCustomRange in SystemsView.
 *  @param lastScanCustomRange - Custom date range when `last_scan` is 'custom'.
 *                             Get from DataViewFiltersContext.lastScanCustomRange in SystemsView.
 *  @returns                   HostFilters object, or undefined when no host filters are active
 */
export const buildHostFilters = (
  filters: SystemsViewFilterState,
  lastSeenCustomRange?: LastSeenCustomRange,
  lastScanCustomRange?: LastScanCustomRange,
): HostFilters | undefined => {
  const hostFilters: HostFilters = {};
  const hostnameOrId =
    typeof filters.hostname_or_id === 'string' ? filters.hostname_or_id : '';
  const status = asStringList(filters.status);
  const source = asStringList(filters.source);
  const tags = asStringList(filters.tags);
  const groupId = asStringList(filters.group_id);
  const systemType = asStringList(filters.system_type);
  const recommendationSeverity = asStringList(filters.recommendation_severity);
  const incidentStatus = asStringList(filters.incident_status);
  const cveSeverity = asStringList(filters.cve_severity);
  const knownExploit = asStringList(filters.known_exploit);
  const securityRule = asStringList(filters.security_rule);
  const installableAdvisoryType = asStringList(
    filters.installable_advisory_type,
  );
  const template = asStringList(filters.template);
  const lastScanResult = asStringList(filters.last_scan_result);

  if (hostnameOrId) {
    hostFilters.hostname_or_id = hostnameOrId;
  }

  if (status.length) {
    hostFilters.staleness = status as HostFilters['staleness'];
  }

  if (source.length) {
    hostFilters.registered_with = source;
  }

  if (tags.length) {
    hostFilters.tags = tags;
  }

  if (groupId.length) {
    // The workspace filter selects workspace UUIDs, and the backend matches
    // workspace_id by UUID (like the table's own workspaceId query param).
    // workspace_name is name-matched server-side and must not carry UUIDs.
    hostFilters.workspace_id = groupId;
  }

  if (systemType.length) {
    const mapped = buildSystemType(
      systemType,
      Object.values(HostFiltersSystemTypeEnum),
    );
    if (mapped.length) {
      hostFilters.system_type = mapped;
    }
  }

  if (recommendationSeverity.length) {
    hostFilters.recommendation_severity =
      recommendationSeverity as HostFiltersRecommendationSeverityEnum[];
  }

  if (incidentStatus.length) {
    hostFilters.incident_status =
      incidentStatus as HostFiltersIncidentStatusEnum[];
  }

  if (cveSeverity.length) {
    hostFilters.cve_severity = cveSeverity as HostFiltersCveSeverityEnum[];
  }

  if (knownExploit.length) {
    hostFilters.known_exploit = knownExploit as HostFiltersKnownExploitEnum[];
  }

  if (securityRule.length) {
    hostFilters.security_rule = securityRule as HostFiltersSecurityRuleEnum[];
  }

  if (installableAdvisoryType.length) {
    hostFilters.installable_advisory_type =
      installableAdvisoryType as HostFiltersInstallableAdvisoryTypeEnum[];
  }

  // Single-select in the toolbar, scalar on the wire.
  if (template.length) {
    hostFilters.template = template[0] as HostFiltersTemplateEnum;
  }

  if (lastScanResult.length) {
    hostFilters.last_scan_result =
      lastScanResult as HostFiltersLastScanResultEnum[];
  }

  const lastSeenParams = lastSeenKeysToApiParams(
    normalizeLastSeenFilterValue(filters.last_seen),
    lastSeenCustomRange ?? {},
  );
  if (lastSeenParams?.lastCheckInStart) {
    hostFilters.last_check_in_start = lastSeenParams.lastCheckInStart;
  }
  if (lastSeenParams?.lastCheckInEnd) {
    hostFilters.last_check_in_end = lastSeenParams.lastCheckInEnd;
  }

  const lastScanParams = lastScanKeysToApiParams(
    normalizeLastSeenFilterValue(filters.last_scan),
    lastScanCustomRange ?? {},
  );
  if (lastScanParams?.lastScanStart) {
    hostFilters.last_scan_start = lastScanParams.lastScanStart;
  }
  if (lastScanParams?.lastScanEnd) {
    hostFilters.last_scan_end = lastScanParams.lastScanEnd;
  }

  return Object.keys(hostFilters).length > 0 ? hostFilters : undefined;
};

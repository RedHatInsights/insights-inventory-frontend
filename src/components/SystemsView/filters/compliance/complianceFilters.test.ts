import { expect } from '@jest/globals';
import moment from 'moment';
import { filterCatalog } from '../catalog';
import { buildFilterParams } from '../buildFilterParams';
import { bindInventoryHostListFilters } from '../inventory/bindInventoryFilters';
import { bindComplianceFilters } from './bindComplianceFilters';
import {
  complianceLastScanSpec,
  policyAssignmentSpec,
} from './filterDefinitions';

const EMPTY_FILTER_STATE = {
  hostname_or_id: '',
  status: [],
  source: [],
  operating_system: [],
  system_type: [],
  group_id: [],
  tags: [],
  workloads: [],
  last_seen: '',
  policy_assignment: [],
  compliance_last_scan: '',
};

const foldComplianceParams = (
  filters: Record<string, unknown>,
  customDateRanges: Record<string, unknown> = {},
) =>
  buildFilterParams(bindComplianceFilters(filterCatalog), filters, {
    customDateRanges,
  } as never);

describe('Compliance filters', () => {
  const filters = bindComplianceFilters(filterCatalog);

  it('binds exactly the two Compliance filters, in toolbar order', () => {
    const filterIds = filters.map((filter) => filter.filterId);

    expect(filterIds).toEqual(['policy_assignment', 'compliance_last_scan']);
  });

  describe('Policies', () => {
    it('is a single-select filter', () => {
      expect(policyAssignmentSpec.type).toBe('single-select');
    });

    it('offers assigned and not_assigned only, labeled Present / Not present', () => {
      expect(policyAssignmentSpec.options).toEqual([
        { label: 'Present', value: 'assigned' },
        { label: 'Not present', value: 'not_assigned' },
      ]);
    });

    it('unwraps the single-select array into the policyAssignment param list', () => {
      const params = foldComplianceParams({
        ...EMPTY_FILTER_STATE,
        policy_assignment: ['assigned'],
      });

      expect(params.policyAssignment).toEqual(['assigned']);
    });

    it('sends not_assigned too', () => {
      const params = foldComplianceParams({
        ...EMPTY_FILTER_STATE,
        policy_assignment: ['not_assigned'],
      });

      expect(params.policyAssignment).toEqual(['not_assigned']);
    });
  });

  describe('Last scan', () => {
    it('is a date-range filter, like Last seen', () => {
      expect(complianceLastScanSpec.type).toBe('date-range');
    });

    it('titles the toolbar attribute "Last scan" but the chip "Last compliance scan"', () => {
      expect(complianceLastScanSpec.title).toBe('Last scan');
      expect(complianceLastScanSpec.chipTitle).toBe('Last compliance scan');
    });

    it('offers the same relative-date presets as Last seen, including Custom', () => {
      expect(
        complianceLastScanSpec.options.map((option) => option.key),
      ).toEqual(['last24', '24more', '7more', '15more', '30more', 'custom']);
    });

    it('maps a preset to a single complianceLastScan bound', () => {
      const now = new Date('2026-08-15T12:00:00.000Z');
      jest.useFakeTimers().setSystemTime(now);

      try {
        const params = foldComplianceParams({
          ...EMPTY_FILTER_STATE,
          compliance_last_scan: '15more',
        });

        expect(params.complianceLastScanEnd).toBe(
          moment(now).subtract(15, 'days').toISOString(),
        );
        expect(params.complianceLastScanStart).toBeUndefined();
      } finally {
        jest.useRealTimers();
      }
    });

    it('maps a custom range from customDateRanges to both complianceLastScan bounds', () => {
      const params = foldComplianceParams(
        { ...EMPTY_FILTER_STATE, compliance_last_scan: 'custom' },
        {
          compliance_last_scan: {
            start: '2026-07-29T00:00:00.000Z',
            end: '2026-07-30T23:59:59.999Z',
          },
        },
      );

      expect(params).toEqual(
        expect.objectContaining({
          complianceLastScanStart: '2026-07-29T00:00:00.000Z',
          complianceLastScanEnd: '2026-07-30T23:59:59.999Z',
        }),
      );
    });
  });

  it('omits the Compliance params when no values are selected', () => {
    const params = foldComplianceParams(EMPTY_FILTER_STATE);

    expect(params).not.toHaveProperty('policyAssignment');
    expect(params).not.toHaveProperty('complianceLastScanStart');
    expect(params).not.toHaveProperty('complianceLastScanEnd');
  });

  it('keeps the Compliance filters out of the host-list toolbar', () => {
    // The `/hosts` list endpoint does not support app-data filters, so the
    // host-list binding must never grow them.
    const listFilterIds = bindInventoryHostListFilters(filterCatalog).map(
      (filter) => filter.filterId,
    );

    expect(listFilterIds).not.toContain('policy_assignment');
    expect(listFilterIds).not.toContain('compliance_last_scan');
  });
});

import { expect } from '@jest/globals';
import moment from 'moment';
import { buildHostFilters } from './buildHostFilters';

const EMPTY_FILTERS = {
  hostname_or_id: '',
  status: [],
  source: [],
  tags: [],
  group_id: [],
  system_type: [],
  last_seen: '',
};

describe('buildHostFilters', () => {
  it('returns undefined when no host filters are active', () => {
    expect(buildHostFilters(EMPTY_FILTERS)).toBeUndefined();
  });

  it('maps the simple host-level filters', () => {
    expect(
      buildHostFilters({
        ...EMPTY_FILTERS,
        hostname_or_id: 'prod',
        status: ['fresh', 'stale'],
        source: ['puptoo', 'yupana'],
        tags: ['env/prod'],
        group_id: ['workspace-1'],
      }),
    ).toEqual({
      hostname_or_id: 'prod',
      staleness: ['fresh', 'stale'],
      registered_with: ['puptoo', 'yupana'],
      tags: ['env/prod'],
      workspace_id: ['workspace-1'],
    });
  });

  it('expands the image system type to bootc and edge', () => {
    expect(
      buildHostFilters({
        ...EMPTY_FILTERS,
        system_type: ['conventional', 'image'],
      }),
    ).toEqual({ system_type: ['conventional', 'bootc', 'edge'] });
  });

  it('drops system-type values outside the valid enum', () => {
    expect(
      buildHostFilters({
        ...EMPTY_FILTERS,
        system_type: ['conventional', 'bogus'],
      }),
    ).toEqual({ system_type: ['conventional'] });
  });

  it('maps a preset last_seen to a single last_check_in bound', () => {
    const result = buildHostFilters({ ...EMPTY_FILTERS, last_seen: '15more' });

    expect(result?.last_check_in_end).toBeDefined();
    expect(result?.last_check_in_start).toBeUndefined();
  });

  it('maps multiple recommendation severities to the host filter list', () => {
    expect(
      buildHostFilters({
        ...EMPTY_FILTERS,
        recommendation_severity: ['critical', 'low'],
      }),
    ).toEqual({ recommendation_severity: ['critical', 'low'] });
  });

  it('keeps multiple incident statuses as a list', () => {
    expect(
      buildHostFilters({
        ...EMPTY_FILTERS,
        incident_status: ['not_present', 'not_analyzed'],
      }),
    ).toEqual({ incident_status: ['not_present', 'not_analyzed'] });
  });

  it('combines the Advisor filters with the other host filters', () => {
    expect(
      buildHostFilters({
        ...EMPTY_FILTERS,
        status: ['fresh'],
        recommendation_severity: ['critical', 'important'],
        incident_status: ['present'],
      }),
    ).toEqual({
      staleness: ['fresh'],
      recommendation_severity: ['critical', 'important'],
      incident_status: ['present'],
    });
  });

  it('maps multiple CVE severities to the host filter list', () => {
    expect(
      buildHostFilters({
        ...EMPTY_FILTERS,
        cve_severity: ['critical', 'low'],
      }),
    ).toEqual({ cve_severity: ['critical', 'low'] });
  });

  it('keeps multiple known exploit values as a list', () => {
    expect(
      buildHostFilters({
        ...EMPTY_FILTERS,
        known_exploit: ['not_present', 'not_evaluated'],
      }),
    ).toEqual({ known_exploit: ['not_present', 'not_evaluated'] });
  });

  it('keeps multiple security rule values as a list', () => {
    expect(
      buildHostFilters({
        ...EMPTY_FILTERS,
        security_rule: ['not_present', 'not_evaluated'],
      }),
    ).toEqual({ security_rule: ['not_present', 'not_evaluated'] });
  });

  it('combines the Vulnerability filters with the other host filters', () => {
    expect(
      buildHostFilters({
        ...EMPTY_FILTERS,
        status: ['fresh'],
        cve_severity: ['critical', 'important'],
        known_exploit: ['present'],
        security_rule: ['present'],
      }),
    ).toEqual({
      staleness: ['fresh'],
      cve_severity: ['critical', 'important'],
      known_exploit: ['present'],
      security_rule: ['present'],
    });
  });

  it('maps multiple installable advisory types to the host filter list', () => {
    expect(
      buildHostFilters({
        ...EMPTY_FILTERS,
        installable_advisory_type: ['security', 'bugfix'],
      }),
    ).toEqual({ installable_advisory_type: ['security', 'bugfix'] });
  });

  it('unwraps the single-select template into a scalar host filter', () => {
    expect(
      buildHostFilters({ ...EMPTY_FILTERS, template: ['present'] }),
    ).toEqual({ template: 'present' });
  });

  it('combines the Content filters with the other host filters', () => {
    expect(
      buildHostFilters({
        ...EMPTY_FILTERS,
        status: ['fresh'],
        installable_advisory_type: ['security', 'not_evaluated'],
        template: ['not_present'],
      }),
    ).toEqual({
      staleness: ['fresh'],
      installable_advisory_type: ['security', 'not_evaluated'],
      template: 'not_present',
    });
  });

  it('maps a custom last_seen range to both last_check_in bounds', () => {
    const result = buildHostFilters(
      { ...EMPTY_FILTERS, last_seen: 'custom' },
      {
        last_seen: {
          start: '2026-07-29T00:00:00.000Z',
          end: '2026-07-30T23:59:59.999Z',
        },
      },
    );

    expect(result).toEqual({
      last_check_in_start: '2026-07-29T00:00:00.000Z',
      last_check_in_end: '2026-07-30T23:59:59.999Z',
    });
  });

  it('maps an open-ended custom range with only a start bound', () => {
    expect(
      buildHostFilters(
        { ...EMPTY_FILTERS, last_seen: 'custom' },
        { last_seen: { start: '2026-07-29T00:00:00.000Z' } },
      ),
    ).toEqual({ last_check_in_start: '2026-07-29T00:00:00.000Z' });
  });

  it('maps an open-ended custom range with only an end bound', () => {
    expect(
      buildHostFilters(
        { ...EMPTY_FILTERS, last_seen: 'custom' },
        { last_seen: { end: '2026-07-30T23:59:59.999Z' } },
      ),
    ).toEqual({ last_check_in_end: '2026-07-30T23:59:59.999Z' });
  });

  it('returns undefined when custom has no bounds selected', () => {
    expect(
      buildHostFilters({ ...EMPTY_FILTERS, last_seen: 'custom' }, {}),
    ).toBeUndefined();
  });

  it('maps multiple last scan results to the host filter list', () => {
    expect(
      buildHostFilters({
        ...EMPTY_FILTERS,
        last_scan_result: ['present', 'not_scanned'],
      }),
    ).toEqual({ last_scan_result: ['present', 'not_scanned'] });
  });

  it('maps a preset last_scan to a single last_scan bound', () => {
    const now = new Date('2026-08-15T12:00:00.000Z');
    jest.useFakeTimers().setSystemTime(now);

    try {
      const result = buildHostFilters({
        ...EMPTY_FILTERS,
        last_scan: '15more',
      });

      expect(result?.last_scan_end).toBe(
        moment(now).subtract(15, 'days').toISOString(),
      );
      expect(result?.last_scan_start).toBeUndefined();
    } finally {
      jest.useRealTimers();
    }
  });

  it('combines the Malware filters with the other host filters', () => {
    expect(
      buildHostFilters({
        ...EMPTY_FILTERS,
        status: ['fresh'],
        last_scan_result: ['present'],
        last_scan: '7more',
      }),
    ).toEqual(
      expect.objectContaining({
        staleness: ['fresh'],
        last_scan_result: ['present'],
        last_scan_end: expect.any(String),
      }),
    );
  });

  it('maps a custom last_scan range to both last_scan bounds', () => {
    const result = buildHostFilters(
      { ...EMPTY_FILTERS, last_scan: 'custom' },
      {
        last_scan: {
          start: '2026-07-29T00:00:00.000Z',
          end: '2026-07-30T23:59:59.999Z',
        },
      },
    );

    expect(result).toEqual({
      last_scan_start: '2026-07-29T00:00:00.000Z',
      last_scan_end: '2026-07-30T23:59:59.999Z',
    });
  });

  it('returns undefined when last_scan custom has no bounds selected', () => {
    expect(
      buildHostFilters({ ...EMPTY_FILTERS, last_scan: 'custom' }, {}),
    ).toBeUndefined();
  });

  it('maps multiple policy assignments to the host filter list', () => {
    expect(
      buildHostFilters({
        ...EMPTY_FILTERS,
        policy_assignment: ['assigned', 'not_assigned'],
      }),
    ).toEqual({ policy_assignment: ['assigned', 'not_assigned'] });
  });

  it('maps a preset compliance_last_scan to a single compliance_last_scan bound', () => {
    const now = new Date('2026-08-15T12:00:00.000Z');
    jest.useFakeTimers().setSystemTime(now);

    try {
      const result = buildHostFilters({
        ...EMPTY_FILTERS,
        compliance_last_scan: '15more',
      });

      expect(result?.compliance_last_scan_end).toBe(
        moment(now).subtract(15, 'days').toISOString(),
      );
      expect(result?.compliance_last_scan_start).toBeUndefined();
    } finally {
      jest.useRealTimers();
    }
  });

  it('combines the Compliance filters with the other host filters', () => {
    expect(
      buildHostFilters({
        ...EMPTY_FILTERS,
        status: ['fresh'],
        policy_assignment: ['assigned'],
        compliance_last_scan: '7more',
      }),
    ).toEqual(
      expect.objectContaining({
        staleness: ['fresh'],
        policy_assignment: ['assigned'],
        compliance_last_scan_end: expect.any(String),
      }),
    );
  });

  it('maps a custom compliance_last_scan range to both bounds', () => {
    const result = buildHostFilters(
      { ...EMPTY_FILTERS, compliance_last_scan: 'custom' },
      {
        compliance_last_scan: {
          start: '2026-07-29T00:00:00.000Z',
          end: '2026-07-30T23:59:59.999Z',
        },
      },
    );

    expect(result).toEqual({
      compliance_last_scan_start: '2026-07-29T00:00:00.000Z',
      compliance_last_scan_end: '2026-07-30T23:59:59.999Z',
    });
  });

  it('returns undefined when compliance_last_scan custom has no bounds selected', () => {
    expect(
      buildHostFilters(
        { ...EMPTY_FILTERS, compliance_last_scan: 'custom' },
        {},
      ),
    ).toBeUndefined();
  });

  it('maps independent custom ranges for last_seen and last_scan together', () => {
    const result = buildHostFilters(
      { ...EMPTY_FILTERS, last_seen: 'custom', last_scan: 'custom' },
      {
        last_seen: {
          start: '2026-07-29T00:00:00.000Z',
          end: '2026-07-30T23:59:59.999Z',
        },
        last_scan: {
          start: '2026-08-01T00:00:00.000Z',
          end: '2026-08-02T23:59:59.999Z',
        },
      },
    );

    expect(result).toEqual({
      last_check_in_start: '2026-07-29T00:00:00.000Z',
      last_check_in_end: '2026-07-30T23:59:59.999Z',
      last_scan_start: '2026-08-01T00:00:00.000Z',
      last_scan_end: '2026-08-02T23:59:59.999Z',
    });
  });
});

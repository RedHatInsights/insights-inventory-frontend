import { expect } from '@jest/globals';
import moment from 'moment';
import type { ViewConfiguration } from '../../../api/inventoryViewsApi';
import {
  hostnameSpec,
  statusSpec,
  tagsSpec,
} from '../../SystemsView/filters/inventory/filterDefinitions';
import { inventoryViewsFilterSpecs } from '../inventoryViewsFilterSpecs';
import {
  isSortDirty,
  areFiltersDirty,
  areColumnsDirty,
  isCustomDateRangeDirty,
  FILTER_PARAM_KEYS,
} from './useViewDirtyState';

const makeParams = (entries: Record<string, string | string[]> = {}) => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(entries)) {
    if (Array.isArray(value)) {
      value.forEach((v) => params.append(key, v));
    } else {
      params.set(key, value);
    }
  }
  return params;
};

const makeColumn = (key: string, isShown: boolean) => ({ key, isShown });

describe('isSortDirty', () => {
  it('returns false when no sort params in URL', () => {
    expect(
      isSortDirty(makeParams(), { key: 'display_name', direction: 'asc' }),
    ).toBe(false);
  });

  it('returns false when URL sort matches saved sort', () => {
    const params = makeParams({ sort: 'display_name', sort_dir: 'asc' });
    expect(isSortDirty(params, { key: 'display_name', direction: 'asc' })).toBe(
      false,
    );
  });

  it('returns true when sort key differs', () => {
    const params = makeParams({ sort: 'last_check_in', sort_dir: 'asc' });
    expect(isSortDirty(params, { key: 'display_name', direction: 'asc' })).toBe(
      true,
    );
  });

  it('returns true when sort direction differs', () => {
    const params = makeParams({ sort: 'display_name', sort_dir: 'desc' });
    expect(isSortDirty(params, { key: 'display_name', direction: 'asc' })).toBe(
      true,
    );
  });

  it('returns false when only sort key is in URL and matches', () => {
    const params = makeParams({ sort: 'display_name' });
    expect(
      isSortDirty(params, { key: 'display_name', direction: 'desc' }),
    ).toBe(false);
  });

  it('falls back to INITIAL_SORT when no saved sort', () => {
    // INITIAL_SORT = { sortBy: 'last_check_in', direction: 'desc' }
    const params = makeParams({ sort: 'last_check_in', sort_dir: 'desc' });
    expect(isSortDirty(params, undefined)).toBe(false);
  });

  it('detects change from INITIAL_SORT default', () => {
    const params = makeParams({ sort: 'display_name', sort_dir: 'asc' });
    expect(isSortDirty(params, undefined)).toBe(true);
  });
});

describe('areFiltersDirty', () => {
  it('returns false when no filters in URL and no initial filters', () => {
    expect(areFiltersDirty(makeParams(), undefined)).toBe(false);
  });

  it('returns true when URL has a filter but initial is empty', () => {
    const params = makeParams({ operating_system: ['RHEL9.6'] });
    expect(areFiltersDirty(params, undefined)).toBe(true);
  });

  it('returns false when URL filters match defaultValues', () => {
    const params = makeParams({ operating_system: ['RHEL9.6'] });
    const defaults = {
      operating_system: ['RHEL9.6'],
    };
    expect(areFiltersDirty(params, defaults)).toBe(false);
  });

  it('returns true when URL filter value differs from initial', () => {
    const params = makeParams({ operating_system: ['RHEL8.4'] });
    const initial = {
      operating_system: ['RHEL9.6'],
    };
    expect(areFiltersDirty(params, initial)).toBe(true);
  });

  it('returns true when URL has additional filter values', () => {
    const params = makeParams({ operating_system: ['RHEL9.6', 'RHEL8.4'] });
    const initial = {
      operating_system: ['RHEL9.6'],
    };
    expect(areFiltersDirty(params, initial)).toBe(true);
  });

  it('returns true when initial filter is removed from URL', () => {
    const params = makeParams();
    const initial = {
      operating_system: ['RHEL9.6'],
    };
    expect(areFiltersDirty(params, initial)).toBe(true);
  });

  it('handles multiple filter keys independently', () => {
    const params = makeParams({
      operating_system: ['RHEL9.6'],
      tags: ['env=prod'],
    });
    const initial = {
      operating_system: ['RHEL9.6'],
      tags: ['env=prod'],
    };
    expect(areFiltersDirty(params, initial)).toBe(false);
  });

  it('ignores order of multi-value filters', () => {
    const params = makeParams({ tags: ['b', 'a'] });
    const initial = { tags: ['a', 'b'] };
    expect(areFiltersDirty(params, initial)).toBe(false);
  });

  it('is not dirty for a custom Last seen with no chosen dates', () => {
    const params = makeParams({ last_seen: 'custom' });
    expect(areFiltersDirty(params, undefined)).toBe(false);
    expect(areFiltersDirty(params, undefined, {})).toBe(false);
    expect(areFiltersDirty(params, undefined, { last_seen: null })).toBe(false);
  });

  it('is dirty for a custom Last seen once a date bound is chosen', () => {
    const params = makeParams({ last_seen: 'custom' });
    expect(
      areFiltersDirty(params, undefined, {
        last_seen: { start: '2026-01-01T00:00:00Z' },
      }),
    ).toBe(true);
    expect(
      areFiltersDirty(params, undefined, {
        last_seen: { end: '2026-02-01T00:00:00Z' },
      }),
    ).toBe(true);
  });

  it('is not dirty for a custom Last scan with no chosen dates', () => {
    const params = makeParams({ last_scan: 'custom' });
    expect(areFiltersDirty(params, undefined)).toBe(false);
    expect(areFiltersDirty(params, undefined, {})).toBe(false);
  });

  it('is dirty for a custom Last scan once a date bound is chosen', () => {
    const params = makeParams({ last_scan: 'custom' });
    expect(
      areFiltersDirty(params, undefined, {
        last_scan: { start: '2026-01-01T00:00:00Z' },
      }),
    ).toBe(true);
  });

  it('tracks custom Last seen and Last scan ranges independently', () => {
    const params = makeParams({ last_seen: 'custom', last_scan: 'custom' });

    // Neither has a chosen date yet: both bare 'custom' values are cleared.
    expect(areFiltersDirty(params, undefined, {})).toBe(false);

    // Only Last scan has a chosen date: it alone makes the filters dirty.
    expect(
      areFiltersDirty(params, undefined, {
        last_scan: { start: '2026-02-01T00:00:00Z' },
      }),
    ).toBe(true);
  });

  it('is dirty when a boundless custom replaces a saved preset last_seen', () => {
    const params = makeParams({ last_seen: 'custom' });
    const initial = { last_seen: 'last24' };
    expect(areFiltersDirty(params, initial)).toBe(true);
  });

  it('is not dirty for a non-custom last_seen that matches the saved value', () => {
    const params = makeParams({ last_seen: 'last24' });
    const initial = { last_seen: 'last24' };
    expect(areFiltersDirty(params, initial)).toBe(false);
  });

  it('is not dirty when URL matches a stamped ansible defaultValue', () => {
    const params = makeParams({ workloads: ['ansible'] });
    expect(areFiltersDirty(params, { workloads: ['ansible'] })).toBe(false);
  });

  it('is dirty when URL drops a stamped ansible defaultValue', () => {
    expect(areFiltersDirty(makeParams(), { workloads: ['ansible'] })).toBe(
      true,
    );
  });

  it('uses FILTER_PARAM_KEYS from the inventory spec list', () => {
    expect(FILTER_PARAM_KEYS).toEqual(
      inventoryViewsFilterSpecs.map((spec) => spec.filterId),
    );
  });

  // The tests above only compare the key constant against the spec list —
  // they pass even if areFiltersDirty stops using it. These pin the actual
  // behavior through the DEFAULT keys (no explicit filterParamKeys), so a
  // regression to the base toolbar spec list would fail here.
  it('detects a changed recommendation_severity URL value with the default keys', () => {
    expect(
      areFiltersDirty(makeParams({ recommendation_severity: ['critical'] })),
    ).toBe(true);
    expect(
      areFiltersDirty(
        makeParams({ recommendation_severity: ['critical', 'low'] }),
        { recommendation_severity: ['critical'] },
      ),
    ).toBe(true);
    expect(
      areFiltersDirty(makeParams({ recommendation_severity: ['critical'] }), {
        recommendation_severity: ['critical'],
      }),
    ).toBe(false);
  });

  it('detects a changed incident_status URL value with the default keys', () => {
    expect(areFiltersDirty(makeParams({ incident_status: 'present' }))).toBe(
      true,
    );
    expect(
      areFiltersDirty(makeParams({ incident_status: 'present' }), {
        incident_status: ['not_present'],
      }),
    ).toBe(true);
    expect(
      areFiltersDirty(makeParams({ incident_status: 'not_present' }), {
        incident_status: ['not_present'],
      }),
    ).toBe(false);
  });

  it('detects a changed installable_advisory_type URL value with the default keys', () => {
    expect(
      areFiltersDirty(makeParams({ installable_advisory_type: ['security'] })),
    ).toBe(true);
    expect(
      areFiltersDirty(
        makeParams({ installable_advisory_type: ['security', 'bugfix'] }),
        { installable_advisory_type: ['security'] },
      ),
    ).toBe(true);
    expect(
      areFiltersDirty(makeParams({ installable_advisory_type: ['security'] }), {
        installable_advisory_type: ['security'],
      }),
    ).toBe(false);
  });

  it('detects a changed template URL value with the default keys', () => {
    expect(areFiltersDirty(makeParams({ template: 'present' }))).toBe(true);
    expect(
      areFiltersDirty(makeParams({ template: 'present' }), {
        template: ['not_present'],
      }),
    ).toBe(true);
    expect(
      areFiltersDirty(makeParams({ template: 'not_present' }), {
        template: ['not_present'],
      }),
    ).toBe(false);
  });

  it('ignores a URL key when that spec is not in the list', () => {
    const params = makeParams({
      hostname_or_id: 'foo',
      tags: ['env=prod'],
    });
    const keysWithoutTags = [hostnameSpec, statusSpec].map(
      (spec) => spec.filterId,
    );

    expect(
      areFiltersDirty(
        params,
        { hostname_or_id: 'foo' },
        undefined,
        keysWithoutTags,
      ),
    ).toBe(false);
  });

  it('treats a URL key as dirty once that spec is added', () => {
    const params = makeParams({ tags: ['env=prod'] });
    const withoutTags = [hostnameSpec, statusSpec].map((spec) => spec.filterId);
    const withTags = [hostnameSpec, statusSpec, tagsSpec].map(
      (spec) => spec.filterId,
    );

    expect(areFiltersDirty(params, undefined, undefined, withoutTags)).toBe(
      false,
    );
    expect(areFiltersDirty(params, undefined, undefined, withTags)).toBe(true);
  });

  it('drops a URL key from dirty detection when that spec is removed', () => {
    const params = makeParams({ status: ['fresh'] });
    const withStatus = [hostnameSpec, statusSpec].map((spec) => spec.filterId);
    const withoutStatus = [hostnameSpec].map((spec) => spec.filterId);

    expect(areFiltersDirty(params, undefined, undefined, withStatus)).toBe(
      true,
    );
    expect(areFiltersDirty(params, undefined, undefined, withoutStatus)).toBe(
      false,
    );
  });
});

describe('areColumnsDirty', () => {
  it('returns false when baseline is undefined', () => {
    const current = [makeColumn('name', true)];
    expect(areColumnsDirty(undefined, current)).toBe(false);
  });

  it('returns false when current is undefined', () => {
    const baseline = [makeColumn('name', true)];
    expect(areColumnsDirty(baseline, undefined)).toBe(false);
  });

  it('returns false when shown columns match', () => {
    const baseline = [
      makeColumn('name', true),
      makeColumn('os', true),
      makeColumn('tags', false),
    ];
    const current = [
      makeColumn('name', true),
      makeColumn('os', true),
      makeColumn('tags', false),
    ];
    expect(areColumnsDirty(baseline, current)).toBe(false);
  });

  it('returns true when a column is hidden', () => {
    const baseline = [makeColumn('name', true), makeColumn('os', true)];
    const current = [makeColumn('name', true), makeColumn('os', false)];
    expect(areColumnsDirty(baseline, current)).toBe(true);
  });

  it('returns true when a column is shown', () => {
    const baseline = [makeColumn('name', true), makeColumn('os', false)];
    const current = [makeColumn('name', true), makeColumn('os', true)];
    expect(areColumnsDirty(baseline, current)).toBe(true);
  });

  it('returns true when column order changes', () => {
    const baseline = [makeColumn('name', true), makeColumn('os', true)];
    const current = [makeColumn('os', true), makeColumn('name', true)];
    expect(areColumnsDirty(baseline, current)).toBe(true);
  });

  it('returns false when both are empty', () => {
    expect(areColumnsDirty([], [])).toBe(false);
  });

  it('returns true when a hidden tag column is added', () => {
    const baseline = [makeColumn('display_name', true)];
    const current = [
      makeColumn('display_name', true),
      makeColumn('tag:owner', false),
    ];
    expect(areColumnsDirty(baseline, current)).toBe(true);
  });

  it('returns true when a hidden tag column is removed', () => {
    const baseline = [
      makeColumn('display_name', true),
      makeColumn('tag:owner', false),
    ];
    const current = [makeColumn('display_name', true)];
    expect(areColumnsDirty(baseline, current)).toBe(true);
  });

  it('returns false when the same hidden tag column is still present', () => {
    const columns = [
      makeColumn('display_name', true),
      makeColumn('tag:owner', false),
      makeColumn('operating_system', false),
    ];
    expect(areColumnsDirty(columns, columns)).toBe(false);
  });
});

describe('isCustomDateRangeDirty', () => {
  const start = moment('2026-07-29').startOf('day').toISOString();
  const end = moment('2026-07-30').endOf('day').toISOString();
  const savedCustom: ViewConfiguration = {
    columns: [],
    filters: {
      host: { last_check_in_start: start, last_check_in_end: end },
    },
  } as unknown as ViewConfiguration;

  it('returns false when the ranges are untouched (undefined)', () => {
    expect(isCustomDateRangeDirty(savedCustom, undefined)).toBe(false);
  });

  it('returns false when the live range matches the saved range', () => {
    expect(
      isCustomDateRangeDirty(savedCustom, { last_seen: { start, end } }),
    ).toBe(false);
  });

  it('returns true when the end bound changes', () => {
    const newEnd = moment('2026-08-15').endOf('day').toISOString();
    expect(
      isCustomDateRangeDirty(savedCustom, {
        last_seen: { start, end: newEnd },
      }),
    ).toBe(true);
  });

  it('returns true when a bound is dropped (open-ended edit)', () => {
    expect(isCustomDateRangeDirty(savedCustom, { last_seen: { start } })).toBe(
      true,
    );
  });

  it('returns true when the range is cleared', () => {
    expect(isCustomDateRangeDirty(savedCustom, {})).toBe(true);
  });

  it('returns false when neither saved nor live has a range', () => {
    const savedNoRange = {
      columns: [],
      filters: {},
    } as unknown as ViewConfiguration;
    expect(isCustomDateRangeDirty(savedNoRange, {})).toBe(false);
  });

  it('detects a dirty Last scan range independently of an unchanged Last seen range', () => {
    const savedBoth: ViewConfiguration = {
      columns: [],
      filters: {
        host: {
          last_check_in_start: start,
          last_check_in_end: end,
          last_scan_start: start,
          last_scan_end: end,
        },
      },
    } as unknown as ViewConfiguration;

    expect(
      isCustomDateRangeDirty(savedBoth, {
        last_seen: { start, end },
        last_scan: { start, end },
      }),
    ).toBe(false);

    const newLastScanEnd = moment('2026-09-01').endOf('day').toISOString();
    expect(
      isCustomDateRangeDirty(savedBoth, {
        last_seen: { start, end },
        last_scan: { start, end: newLastScanEnd },
      }),
    ).toBe(true);
  });
});

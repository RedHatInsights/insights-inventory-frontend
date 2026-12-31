# Spec: RHINENG-33124

## Summary
Guard WYSIWYG export and saved views against custom filters that cannot be represented in a ViewConfiguration by disabling the export dropdown and saving views with an explanatory tooltip.

## Root Cause
When a custom filter is bound via `bindFilter as custom`, it is applied to the table query through `updateFilterParams`. However, `buildViewConfigFilters` only converts standard inventory/app filter keys when building the export configuration or saving a view. Because the backend validates `ViewConfiguration.filters` against a fixed schema, custom filters cannot be represented in a ViewConfiguration and are silently dropped. This leads to WYSIWYG exports and saved views silently including systems that the table excludes.

## Plan

- `src/components/InventoryViews/utils/viewConfigFilters.ts` (modify): Export a constant set named REPRESENTABLE_FILTER_KEYS containing the 18 filter keys that buildViewConfigFilters (via buildSystemProfileFilters and buildHostFilters) actually reads: operating_system, workloads, hostname_or_id, status, source, tags, group_id, system_type, recommendation_severity, incident_status, cve_severity, known_exploit, security_rule, installable_advisory_type, template, last_scan_result, last_scan, last_seen. Add and export a pure function hasUnrepresentableFilters(filters: SystemsViewFilterState): boolean that returns true when any key in the filters object has an active value and is not in REPRESENTABLE_FILTER_KEYS. A value is considered active when it is truthy and not an empty string and not an empty array — this covers strings, non-empty arrays, booleans (true), numbers, and objects, matching the `Record<string, unknown>` contract of SystemsViewFilterState.

- `src/components/InventoryViews/utils/viewConfigFilters.test.ts` (modify): Add a new describe block for hasUnrepresentableFilters. Test that it returns false for a state containing only known keys (use the existing EMPTY_FILTERS fixture plus a few active values). Test that it returns true when an unknown key (e.g. 'my_custom_filter') has a non-empty array value. Test that it returns true when an unknown key has a boolean value (true). Test that it returns true when an unknown key has a non-empty object value. Test that it returns false when an unknown key has an empty array, empty string, false, null, undefined, or 0 (inactive filter). Test that it returns false for an empty state object.

- `src/components/SystemsView/export/types.ts` (modify): Add an optional disabledTooltip property to the SystemsViewExportConfig interface, typed as string or a function receiving the export state and returning a string or undefined. This follows the same pattern as the existing isDisabled property (static value or predicate).

- `src/components/InventoryViews/hooks/useWysiwygExportConfig.ts` (modify): Import hasUnrepresentableFilters from the viewConfigFilters utility. Update the isDisabled predicate to also return true when hasUnrepresentableFilters(state.filters) is true (in addition to the existing state.total === 0 check). Add a disabledTooltip predicate that returns a user-facing message like 'Export is not available when custom filters are active' when hasUnrepresentableFilters is true, and undefined otherwise.

- `src/components/InventoryViews/hooks/useWysiwygExportConfig.test.ts` (modify): Add a test that verifies isDisabled returns true when the export state's filters contain an unrepresentable key with a non-empty value. Add a test that verifies isDisabled still returns false for standard filter keys. Verify that disabledTooltip returns a string when unrepresentable filters are present, and undefined otherwise.

- `src/components/SystemsView/SystemsViewExport.tsx` (modify): Import Tooltip from @patternfly/react-core. Resolve the disabledTooltip value from exportConfig (evaluating it against exportState if it's a function, same pattern as isDisabled). When isDisabled is true and a non-empty disabledTooltip string is present, wrap the MenuToggle in a Tooltip with the tooltip string as content. Use a wrapping span element to ensure hover events fire even on the disabled toggle, following the same pattern as ActionTooltip in SystemsViewBulkActions.tsx.

- `src/components/SystemsView/SystemsViewExport.test.tsx` (modify): Add a test that renders SystemsViewExport with isDisabled returning true and disabledTooltip returning a string. Verify that the tooltip text is accessible (e.g. via hovering the export toggle and asserting the tooltip content appears). Add a test that verifies no tooltip is shown when isDisabled is true but disabledTooltip is undefined (backward compat with the zero-rows case).

- `src/components/InventoryViews/InventoryViews.tsx` (modify): After computing `filterSpecs`, derive a boolean `hasCustomFilters` by checking if any URL search-param key with an active value is not present in the `filterSpecs` filterId set and is not a known non-filter URL param (e.g. `view_id`, `page`, `per_page`, `sort`, `direction`). Pass `hasCustomFilters` as a new prop to `ViewsToolbar`.

- `src/components/InventoryViews/ViewsToolbar/ViewsToolbar.tsx` (modify): Add an optional `hasCustomFilters?: boolean` prop to `ViewsToolbarProps`. Forward it to `ManageViewButton`.

- `src/components/InventoryViews/ViewsToolbar/ManageViewButton.tsx` (modify): Add an optional `hasCustomFilters?: boolean` prop. When `hasCustomFilters` is true, disable the primary Save/Save As action button and the Save/Save As dropdown items with a tooltip (e.g. 'Saving is not available when custom filters are active'). Use the same `tooltipProps` pattern already used by the 'Set as default' item.

- `src/components/InventoryViews/ViewsToolbar/ManageViewButton.test.tsx` (modify): Add a test verifying that Save and Save As items are disabled with a tooltip when `hasCustomFilters` is true. Add a test verifying normal behavior when `hasCustomFilters` is false or undefined (backward compat).

## Constraints
- The existing export behavior for standard filters and zero-rows disabled state must not change.
- The REPRESENTABLE_FILTER_KEYS set must stay in sync with the keys actually read by buildSystemProfileFilters and buildHostFilters.
- The disabledTooltip property on SystemsViewExportConfig must be optional to avoid breaking existing consumers.
- The hasCustomFilters prop on ViewsToolbar and ManageViewButton must be optional to avoid breaking existing consumers.
- Both the export guard and the save guard must use the same explanatory pattern (tooltip on disabled control) for a consistent user experience.

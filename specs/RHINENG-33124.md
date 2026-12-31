# Spec: RHINENG-33124

## Summary
Guard WYSIWYG export and saved views against custom filters that cannot be represented in a ViewConfiguration by disabling the export dropdown and saving views with an explanatory tooltip.

## Root Cause
When a custom filter is bound via `bindFilter as custom`, it is applied to the table query through `updateFilterParams`. However, `buildViewConfigFilters` only converts standard inventory/app filter keys when building the export configuration or saving a view. Because the backend validates `ViewConfiguration.filters` against a fixed schema, custom filters cannot be represented in a ViewConfiguration and are silently dropped. This leads to WYSIWYG exports and saved views silently including systems that the table excludes.

## Plan

- `src/components/InventoryViews/utils/viewConfigFilters.ts` (modify): Export a constant set named REPRESENTABLE_FILTER_KEYS containing the 18 filter keys that buildViewConfigFilters (via buildSystemProfileFilters and buildHostFilters) actually reads: operating_system, workloads, hostname_or_id, status, source, tags, group_id, system_type, recommendation_severity, incident_status, cve_severity, known_exploit, security_rule, installable_advisory_type, template, last_scan_result, last_scan, last_seen. Add and export a pure function hasUnrepresentableFilters(filters: SystemsViewFilterState): boolean that returns true when any key in the filters object has a non-empty value (non-empty string or non-empty array) and is not in REPRESENTABLE_FILTER_KEYS.

- `src/components/InventoryViews/utils/viewConfigFilters.test.ts` (modify): Add a new describe block for hasUnrepresentableFilters. Test that it returns false for a state containing only known keys (use the existing EMPTY_FILTERS fixture plus a few active values). Test that it returns true when an unknown key (e.g. 'my_custom_filter') has a non-empty array value. Test that it returns false when an unknown key has an empty array or empty string (inactive filter). Test that it returns false for an empty state object.

- `src/components/SystemsView/export/types.ts` (modify): Add an optional disabledTooltip property to the SystemsViewExportConfig interface, typed as string or a function receiving the export state and returning a string or undefined. This follows the same pattern as the existing isDisabled property (static value or predicate).

- `src/components/InventoryViews/hooks/useWysiwygExportConfig.ts` (modify): Import hasUnrepresentableFilters from the viewConfigFilters utility. Update the isDisabled predicate to also return true when hasUnrepresentableFilters(state.filters) is true (in addition to the existing state.total === 0 check). Add a disabledTooltip predicate that returns a user-facing message like 'Export is not available when custom filters are active' when hasUnrepresentableFilters is true, and undefined otherwise.

- `src/components/InventoryViews/hooks/useWysiwygExportConfig.test.ts` (modify): Add a test that verifies isDisabled returns true when the export state's filters contain an unrepresentable key with a non-empty value. Add a test that verifies isDisabled still returns false for standard filter keys. Verify that disabledTooltip returns a string when unrepresentable filters are present, and undefined otherwise.

- `src/components/SystemsView/SystemsViewExport.tsx` (modify): Import Tooltip from @patternfly/react-core. Resolve the disabledTooltip value from exportConfig (evaluating it against exportState if it's a function, same pattern as isDisabled). When isDisabled is true and a non-empty disabledTooltip string is present, wrap the MenuToggle in a Tooltip with the tooltip string as content. Use a wrapping span element to ensure hover events fire even on the disabled toggle, following the same pattern as ActionTooltip in SystemsViewBulkActions.tsx.

- `src/components/SystemsView/SystemsViewExport.test.tsx` (modify): Add a test that renders SystemsViewExport with isDisabled returning true and disabledTooltip returning a string. Verify that the tooltip text is accessible (e.g. via hovering the export toggle and asserting the tooltip content appears). Add a test that verifies no tooltip is shown when isDisabled is true but disabledTooltip is undefined (backward compat with the zero-rows case).

## Constraints
- The existing export behavior for standard filters and zero-rows disabled state must not change.
- The REPRESENTABLE_FILTER_KEYS set must stay in sync with the keys actually read by buildSystemProfileFilters and buildHostFilters.
- The disabledTooltip property on SystemsViewExportConfig must be optional to avoid breaking existing consumers.

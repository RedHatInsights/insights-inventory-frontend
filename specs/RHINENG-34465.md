# Spec: RHINENG-34465

## Summary
Add minWidth setting to the 'Installable advisories' column definition to prevent header truncation

## Root Cause
The `installableAdvisoriesSpec` object in `src/components/SystemsView/columns/content/columnDefinitions.tsx` does not declare a `minWidth` property. The `bindColumn` helper in `src/components/SystemsView/columns/bindColumn.ts` conditionally spreads `minWidth` into the runtime column only when `spec.minWidth !== undefined`. Because `installableAdvisoriesSpec` omits `minWidth`, `bindColumn` produces a column with no width constraint, so the rendered header text "Installable advisories" is truncated (e.g. "Instal…") when the table is narrower than the header needs.

## Plan

- `src/components/SystemsView/columns/content/columnDefinitions.tsx` (modify): Add `minWidth: '12rem'` to the `installableAdvisoriesSpec` object. Once the property is present, `bindColumn` will spread it into the runtime column (`{ minWidth: spec.minWidth }`), ensuring the rendered column is at least 12 rem wide and the header text is no longer truncated. This matches the pattern used by `packagesInstalledSpec` (also `'12rem'`) and other columns with similar-length titles.

## Constraints
- The `minWidth` value must be the string `'12rem'`, matching the convention used by `packagesInstalledSpec` and other columns with similar-length titles
- No other column specs should be modified

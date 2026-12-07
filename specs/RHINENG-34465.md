# Spec: RHINENG-34465

## Summary
Add minWidth setting to the 'Installable advisories' column definition to prevent header truncation

## Root Cause
The 'Installable advisories' column spec (installableAdvisoriesSpec) in src/components/SystemsView/columns/content/columnDefinitions.tsx is missing the minWidth property. Consequently, when the table is rendered, the column header text 'Installable advisories' is truncated to 'Instal...' due to insufficient width.

## Plan

- `src/components/SystemsView/columns/content/columnDefinitions.tsx` (modify): Add minWidth: '12rem' to the installableAdvisoriesSpec object, matching the pattern used by packagesInstalledSpec and other columns with similar title lengths (e.g., advisor's 'Recommendations' column).

## Constraints
- The minWidth value must be '12rem' to match the convention used by other columns with similar-length titles
- No other column specs should be modified

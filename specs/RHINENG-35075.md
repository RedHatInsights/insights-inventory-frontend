# Spec: RHINENG-35075

## Summary
Share '@redhat-cloud-services/frontend-components-notifications' package as a Module Federation singleton shared dependency so SystemsView toasts work in third-party consumers like Patch.

## Root Cause
When Patch loads the federated SystemsView, export toasts from SystemsViewExport never appear because SystemsView calls useNotifications() from inventory's copy of '@redhat-cloud-services/frontend-components-notifications', while Patch's NotificationsProvider uses a different package instance. Since the React context does not match, the hook falls back to no-op defaults. This is caused by '@redhat-cloud-services/frontend-components-notifications' not being shared as a Module Federation singleton dependency.

## Plan

- `fec.config.js` (modify): In the `moduleFederation.shared` array, add a new entry for `@redhat-cloud-services/frontend-components-notifications` configured as a singleton. Model it after the existing `react-router-dom` entry: set `singleton: true`, pull the `version` from `packageJson.dependencies`, and set `requiredVersion` to a compatible semver range covering 6.x. Do not set `import: false` so a local fallback is retained.

## Constraints
- Do not set `import: false` on the shared notifications entry — a local fallback must be preserved.
- The `requiredVersion` range must stay within the 6.x major to avoid breaking compatibility with consumers on the same major.

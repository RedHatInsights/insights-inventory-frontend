# Spec: RHINENG-35075

## Summary
Share '@redhat-cloud-services/frontend-components-notifications' package as a Module Federation singleton shared dependency so SystemsView toasts work in third-party consumers like Patch.

## Root Cause
When Patch loads the federated SystemsView, export toasts from SystemsViewExport never appear because SystemsView calls useNotifications() from inventory's copy of '@redhat-cloud-services/frontend-components-notifications', while Patch's NotificationsProvider uses a different package instance. Since the React context does not match, the hook falls back to no-op defaults. This is caused by '@redhat-cloud-services/frontend-components-notifications' not being shared as a Module Federation singleton dependency.

## Plan

- `fec.config.js` (modify): In the `moduleFederation.shared` array, add a new entry that uses a **trailing-slash key** `@redhat-cloud-services/frontend-components-notifications/` so that Webpack matches all subpath imports (the codebase imports `.../NotificationsProvider` and `.../hooks`, not the bare package name). Configure the entry as a singleton: set `singleton: true`, pull the `version` from `packageJson.dependencies['@redhat-cloud-services/frontend-components-notifications']`, and set `requiredVersion` to a compatible semver range covering 6.x (e.g. `'>=6.0.0 <7.0.0'`). Do not set `import: false` so a local fallback is retained.

## Constraints
- **Use a trailing-slash key** (`@redhat-cloud-services/frontend-components-notifications/`) in the shared config — a bare package key would not match the subpath imports (`/NotificationsProvider`, `/hooks`) used throughout the codebase, leaving them on separate instances.
- Do not set `import: false` on the shared notifications entry — a local fallback must be preserved.
- The `requiredVersion` range must stay within the 6.x major to avoid breaking compatibility with consumers on the same major.
- **Host apps must also share the package.** This spec covers only `insights-inventory-frontend`. Each host that provides `NotificationsProvider` (e.g. `patchman-ui`) must register `@redhat-cloud-services/frontend-components-notifications/` in its own Module Federation `shared` config in the same share scope; otherwise the host's independently bundled provider remains a separate React context and toasts from SystemsView will not appear.

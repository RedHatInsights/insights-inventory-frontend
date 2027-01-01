# Spec: RHINENG-19794

## Summary
Remove group name uniqueness check from the Create workspace and Rename workspace modals when UI Kessel Phase 1 feature flag is enabled, and update the legacy workspace filter to use workspace IDs so that same-named workspaces remain distinguishable.

## Root Cause
Currently, the 'Create workspace' and 'Rename workspace' modals validate group name uniqueness by calling `validateGroupName` via `validateWorkspaceName` in `workspaceNameValidator.js`. With Kessel Phase 1, HBI is removing the unique group name restriction. Therefore, the frontend needs a new UI-specific feature flag (e.g., 'hbi.ui.kessel-phase-1') to conditionally bypass this uniqueness check. Additionally, the legacy `useGroupFilter` hook stores workspace **names** as chip values and URL state, meaning two workspaces with identical names become indistinguishable in both the filter dropdown and bookmarked/shared URLs.

## Plan

### 1. Feature flag hook

- `src/Utilities/hooks/useKesselPhase1FeatureFlag.js` (create): Create a new custom hook that calls `useFeatureFlag('hbi.ui.kessel-phase-1')` (imported from `src/Utilities/useFeatureFlag.js`). Return `isFlagEnabled || false` so the value is `false` when flags are not ready. Follow the same pattern as `useKesselMigrationFeatureFlag`.

### 2. Validator – accept skip option

- `src/components/InventoryGroups/Modals/utils/workspaceNameValidator.js` (modify):
  - Add `skipUniquenessCheck` to the destructured options of `validateWorkspaceName`, defaulting to `false`. The full signature becomes `async (value = '', { trim = false, skipEmpty = false, skipUniquenessCheck = false } = {})`.
  - Insert a guard **after** the existing `skipEmpty` early-return and **before** the `validateGroupName` call: when `skipUniquenessCheck` is truthy, return `undefined` immediately without calling `validateGroupName`.
  - No changes to `createWorkspaceNameValidator`; it already forwards the entire `options` object to `validateWorkspaceName`, so passing `{ trim: true, skipEmpty: true, skipUniquenessCheck: true }` will reach the guard above.

### 3. Create workspace modal

- `src/components/InventoryGroups/Modals/CreateGroupModal.js` (modify):
  - Import `useKesselPhase1FeatureFlag` from `src/Utilities/hooks/useKesselPhase1FeatureFlag.js`.
  - Inside `CreateGroupModal`, call `const isKesselPhase1 = useKesselPhase1FeatureFlag();`.
  - In the `useMemo` that creates `schema`, pass `skipUniquenessCheck: isKesselPhase1` in the options to `createWorkspaceNameValidator`: `createWorkspaceNameValidator({ trim: true, skipEmpty: true, skipUniquenessCheck: isKesselPhase1 })`.
  - Add `isKesselPhase1` to the `useMemo` dependency array so the validator is recreated when the flag becomes ready.
  - Update the module-level `validate` export to accept an optional second argument and forward it: `export const validate = (value = '', { skipUniquenessCheck = false } = {}) => validateWorkspaceName(value, { trim: true, skipEmpty: true, skipUniquenessCheck });`.

### 4. Rename workspace modal

- `src/components/InventoryGroups/Modals/RenameGroupModal.js` (modify):
  - Import `useKesselPhase1FeatureFlag` from `src/Utilities/hooks/useKesselPhase1FeatureFlag.js`.
  - Inside `RenameGroupModal`, call `const isKesselPhase1 = useKesselPhase1FeatureFlag();`.
  - In the `useMemo` that creates `schema`, pass `skipUniquenessCheck: isKesselPhase1` in the options to `createWorkspaceNameValidator`: `createWorkspaceNameValidator({ skipUniquenessCheck: isKesselPhase1 })`.
  - Add `isKesselPhase1` to the `useMemo` dependency array.

### 5. Legacy workspace filter – use IDs for disambiguation

- `src/components/filters/useGroupFilter.js` (modify):
  - **`buildHostGroupChips`**: When a selected group is an object (not a string), use `group.id` as the chip `value` instead of `group.name`. Keep `group.name` as the chip `name` (display label). For ungrouped hosts the chip value remains `''`. This makes chip removal match by unique ID instead of potentially-duplicate name.
  - **`hostGroupFilterToApiValues`**: No change needed. It already converts objects to `group.name` strings, which is required because the host list API filters by `group_name`.
  - **URL/bookmark resolution `useEffect`** (the `setSelectedGroupNames` mapper): When the incoming value is a string, first attempt `groups.find(w => w.id === group)` before falling back to `groups.find(w => w.name === group)`. This allows ID-based URL params to resolve correctly and falls back to name-based resolution for existing bookmarks.

### 6. Unit tests – validator and modals

- `src/components/InventoryGroups/Modals/CreateGroupModal.test.js` (modify):
  - Mock `src/Utilities/hooks/useKesselPhase1FeatureFlag` at the top of the file alongside existing mocks.
  - Add a test for the `validate` function that passes `{ skipUniquenessCheck: true }` and asserts `validateGroupName` is never called.
  - Add a component-level test that mocks `useKesselPhase1FeatureFlag` to return `true` and verifies a user can enter a duplicate workspace name without seeing the 'Workspace name already exists' error.

- `src/components/InventoryGroups/Modals/__tests__/RenameGroupModal.test.js` (modify):
  - Mock `src/Utilities/hooks/useKesselPhase1FeatureFlag` at the top of the file alongside existing mocks.
  - Add a test that mocks the hook to return `true` and verifies the rename modal does not show the 'Workspace name already exists' error for a duplicate name.

### 7. Unit tests – legacy filter

- `src/components/filters/useGroupFilter.test.js` (modify):
  - Add tests for `buildHostGroupChips` verifying that object-typed selections produce chips with `value` set to `group.id`.
  - Add a test for URL resolution verifying that an ID string in the selection resolves via `group.id` before falling back to `group.name`.

## Constraints
- The existing behavior (uniqueness check active) must remain the default when the feature flag is disabled or not ready.
- Do not remove or modify the existing `validateGroupName` API utility; only conditionally skip calling it.
- The new `WorkspaceFilter.tsx` component already defaults to ID-based values (`valueKey = 'id'`); no changes are needed there.
- The host list API only supports `group_name` filtering. Full server-side disambiguation of same-named workspaces requires a backend change and is out of scope.

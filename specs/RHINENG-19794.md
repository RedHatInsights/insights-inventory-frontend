# Spec: RHINENG-19794

## Summary
Remove group name uniqueness check from Create workspace modal when UI Kessel Phase 1 feature flag is enabled

## Root Cause
Currently, the 'Create workspace' and 'Rename workspace' modals validate group name uniqueness by calling `validateGroupName` via `validateWorkspaceName` in `workspaceNameValidator.js`. With Kessel Phase 1, HBI is removing the unique group name restriction. Therefore, the frontend needs a new UI-specific feature flag (e.g., 'hbi.ui.kessel-phase-1') to conditionally bypass this uniqueness check.

## Plan

- `src/Utilities/hooks/useKesselPhase1FeatureFlag.js` (create): Create a new custom hook that checks the 'hbi.ui.kessel-phase-1' feature flag. Follow the same pattern as the existing `useKesselMigrationFeatureFlag` hook in the same directory, returning a boolean (defaulting to false when flags are not ready).

- `src/components/InventoryGroups/Modals/utils/workspaceNameValidator.js` (modify): Add a `skipUniquenessCheck` option to the options parameter of `validateWorkspaceName`. When `skipUniquenessCheck` is truthy, skip the `validateGroupName` API call and return undefined immediately (after the existing empty-check logic). Ensure `createWorkspaceNameValidator` passes this new option through to `validateWorkspaceName`.

- `src/components/InventoryGroups/Modals/CreateGroupModal.js` (modify): Import and call the new `useKesselPhase1FeatureFlag` hook inside the component. Pass `skipUniquenessCheck` (set to the flag's value) in the options when calling `createWorkspaceNameValidator` inside `useMemo`, and add the flag value to the `useMemo` dependency array. Also update the module-level `validate` export to accept and forward an optional `skipUniquenessCheck` option.

- `src/components/InventoryGroups/Modals/RenameGroupModal.js` (modify): Import and call the new `useKesselPhase1FeatureFlag` hook inside the component. Pass `skipUniquenessCheck` (set to the flag's value) in the options when calling `createWorkspaceNameValidator` inside `useMemo`, and add the flag value to the `useMemo` dependency array.

- `src/components/InventoryGroups/Modals/CreateGroupModal.test.js` (modify): Add a test case for the `validate` function that passes `skipUniquenessCheck: true` and verifies `validateGroupName` is never called. Add a component-level test that mocks `useKesselPhase1FeatureFlag` to return true and verifies a user can create a workspace with a duplicate name (i.e., the uniqueness error is not shown). Mock the new hook module at the top of the file alongside the existing mocks.

- `src/components/InventoryGroups/Modals/__tests__/RenameGroupModal.test.js` (modify): Add a test case that mocks `useKesselPhase1FeatureFlag` to return true and verifies the rename modal does not show the 'Workspace name already exists' error for a duplicate name. Mock the new hook module at the top of the file alongside the existing mocks.

## Constraints
- The existing behavior (uniqueness check active) must remain the default when the feature flag is disabled or not ready.
- Do not remove or modify the existing validateGroupName API utility; only conditionally skip calling it.

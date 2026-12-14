# Spec: RHINENG-34483

## Summary
Prevent the 'Name' column from being reordered in the column management modal.

## Root Cause
The 'Name' column is configured as `isUntoggleable: true` in `nameSpec` inside `src/components/SystemsView/columns/inventory/columnDefinitions.tsx`, which prevents it from being unchecked/hidden. However, there is currently no property or logic in `ColumnManagementModal` or `ListManager` to prevent a column from being reordered via drag-and-drop. As a result, users can drag the 'Name' column to any position, which breaks the layout because the 'Name' column has a sticky right divider that expects it to remain as the first column.

## Plan

- `src/components/ListManager/ListManager.tsx` (modify):
  1. **Normalize on init and sync**: In both the `useState` initializer and the `useEffect` that synchronizes with the `columns` prop, sort the mapped array so that all `isUntoggleable` items come first (preserving their relative order) followed by the remaining items. This ensures that even if the incoming `columns` prop already has a pinned column in a non-first position, it is moved to the front before `currentColumns` is set.
  2. **Split rendering when enableDragDrop is true**: Derive two groups from `currentColumns` — pinned items (`isUntoggleable === true`) and draggable items (the rest). Render pinned items as static `DataListItem` rows in a separate compact `DataList` above the `DragDropSort` component, using the existing `renderDataListItem` helper (no drag handle). Pass **only** the draggable items to `DragDropSort` so that pinned columns cannot be dragged at all.
  3. **Recombine in onDrag**: In the `onDrag` handler, prepend the pinned items to the reordered draggable items so the full column array passed to `onOrderChange` and stored in state always keeps pinned columns at the front.

- `src/components/ColumnManagementModal/ColumnManagementModal.test.tsx` (modify): Add a test case that renders the ColumnManagementModal with enableDragDrop={true} and an appliedColumns array containing an isUntoggleable column (like the existing nameColumn fixture, with isUntoggleable: true added) alongside a normal toggleable column. Assert that the untoggleable column's checkbox is still rendered (it remains visible) but that it appears outside the drag-drop container — verify it does not have a sibling drag-handle control element while the toggleable column does.

## Constraints
- The Name column must always remain at the top of the column management list and must not have a drag handle
- No new properties are added to any interface — the existing isUntoggleable property is reused as the signal for pinning
- Drag-and-drop for all other (toggleable) columns must continue to work normally

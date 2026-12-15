# Spec: RHINENG-22410

## Summary
Stop using the "staleness" filter by default on the "GET /tags" requests to make filter usage consistent with "/hosts" requests.

## Root Cause
The UI is still passing the `staleness` filter with all staleness states (`[...STALENESS_VALUES]`) by default in the `GET /tags` API requests. This happens in three places:
1. `src/components/SystemsView/hooks/useTagsQuery.ts` — `fetchTags` passes `staleness: [...STALENESS_VALUES]` to `getTagList`.
2. `src/components/InventoryViews/hooks/useAccountTagCatalog.ts` — `fetchAccountTags` passes `staleness: [...STALENESS_VALUES]` to `getTagList`.
3. `src/api/api.js` — `getAllTags` passes `staleness: STALENESS_VALUES` to `apiGetTags`, used by the inventory toolbar and tag modal via `fetchAllTags`.

Since the backend defaults to all staleness states when the filter is omitted, and the UI has already stopped using this filter on `/hosts` requests, we should remove the `staleness` parameter from all three call sites to make the filter usage consistent and stop sending it by default.

## Plan

- `src/components/SystemsView/hooks/useTagsQuery.ts` (modify): Remove the `staleness` property from the object passed to `getTagList` in the `fetchTags` function. Also remove the now-unused import of `STALENESS_VALUES` from `../../../Utilities/staleness`.

- `src/components/InventoryViews/hooks/useAccountTagCatalog.ts` (modify): Remove the `staleness` property from the object passed to `getTagList` in the `fetchAccountTags` function. Also remove the now-unused import of `STALENESS_VALUES` from `../../../Utilities/staleness`.

- `src/api/api.js` (modify): In the `getAllTags` function, remove the `staleness: STALENESS_VALUES` property from the object passed to `apiGetTags`. Also remove the now-unused import of `STALENESS_VALUES` from `../Utilities/staleness`.

- `src/components/InventoryViews/hooks/useAccountTagCatalog.test.ts` (modify): Add an assertion to the first test case verifying that the `staleness` property is **not** present in the arguments passed to `getTagList`. Use `expect.not.objectContaining` (or check the actual call args) to confirm staleness is absent.

- `src/api/tagsApi.test.js` (modify): Update all mocked URL param strings to remove the `&staleness=fresh&staleness=stale&staleness=stale_warning` segments. The four test cases (`should generate get all tags call`, `should generate get all tags call with search`, `should generate get all tags call with perPage`, `should generate get all tags call with page`) each have a `params` string that includes staleness query parameters — remove those staleness segments so the expected URLs match the new behavior.

## Constraints
- Do not remove or alter any staleness filter that is explicitly set by user interaction — only remove the default/hardcoded usage of STALENESS_VALUES in tag-fetching functions and hooks.

import { expect } from '@playwright/test';
import { navigateToInventorySystemsFunc } from './helpers/navHelpers';
import { test } from './helpers/fixtures';
import { columnManagementModal } from './helpers/views/columnManagementModal';
import {
  totalDefaultColumns,
  defaultInventoryColumns,
  advisorColumns,
  complianceColumns,
  patchColumns,
  malwareColumns,
  inventoryColumns,
  vulnerabilityColumns,
  validateDataColumnSortOrder,
  validateSortDirection,
  scrollColumnIntoView,
  scrollTableToPosition,
  isTableHorizontallyScrollable,
  allColumns,
} from './helpers/views/columnHelpers';

test.describe(
  'Inventory Views default columns',
  { tag: ['@inventory-views'] },
  () => {
    test('User should see only default columns when navigating to Systems page', async ({
      page,
    }) => {
      await test.step('Navigate to Inventory → Systems', async () => {
        await navigateToInventorySystemsFunc(page);
      });

      await test.step(`Verify only default appColumns are displayed`, async () => {
        // Total appColumns includes checkbox (first) and per-row actions (last)
        const visibleHeaders = page.locator('th').filter({ hasText: /.+/ });
        await expect(visibleHeaders).toHaveCount(totalDefaultColumns);

        for (const columnName of defaultInventoryColumns) {
          await expect(
            page.locator('th').filter({ hasText: new RegExp(columnName) }),
          ).toBeVisible({ timeout: 10000 });
        }
      });
    });
  },
);

test.describe('Inventory Views application columns', () => {
  test.beforeEach(async ({ page }) => {
    await navigateToInventorySystemsFunc(page);
    // Ensure we're starting with default columns only
    const visibleHeaders = page.locator('th').filter({ hasText: /.+/ });
    await expect(visibleHeaders).toHaveCount(totalDefaultColumns);
  });

  const columnTestCases = [
    { name: 'Advisor', appColumns: advisorColumns },
    { name: 'Compliance', appColumns: complianceColumns },
    { name: 'Patch', appColumns: patchColumns },
    { name: 'Malware', appColumns: malwareColumns },
    { name: 'Inventory', appColumns: inventoryColumns },
    { name: 'Vulnerability', appColumns: vulnerabilityColumns },
  ];

  const columnSortableTestCases = [
    {
      name: 'Advisor',
      appColumns: [{ name: 'Recommendations' }, { name: 'Incidents' }],
    },
    {
      name: 'Compliance',
      appColumns: [{ name: 'Last compliance scan' }],
    },
    {
      name: 'Patch',
      appColumns: [
        { name: 'Installable advisories' },
        { name: 'Installed packages' },
      ],
    },
    {
      name: 'Malware',
      appColumns: [{ name: 'Last malware scan' }],
    },
    {
      name: 'Inventory',
      appColumns: [{ name: 'Status' }],
    },
    {
      name: 'Vulnerability',
      // 'Vulnerabilities' is intentionally omitted: it shares a sortBy field
      // with 'Critical CVEs' (Phase 1), so its sort caret is ambiguous until
      // composite sorting lands. Sort validation uses columns with distinct
      // sortBy fields.
      appColumns: [{ name: 'Critical CVEs' }, { name: 'Important CVEs' }],
    },
  ];

  for (const { name, appColumns } of columnTestCases) {
    test(
      `User can enable ${name} columns via Manage Columns`,
      { tag: ['@inventory-views'] },
      async ({ page }) => {
        const modal = columnManagementModal(page);

        await test.step(`Open Manage Columns and apply ${name} columns`, async () => {
          await modal.open();

          for (const columnName of appColumns) {
            await modal.enableColumn(columnName);
          }
          const totalModifiedColumns =
            defaultInventoryColumns.length + appColumns.length;
          await expect(modal.selectedCount).toHaveText(
            `${totalModifiedColumns} selected`,
          );
        });

        await test.step(`Verify ${name} columns are applied on systems table`, async () => {
          await modal.save();

          const visibleHeaders = page.locator('th').filter({ hasText: /.+/ });
          await expect(visibleHeaders).toHaveCount(
            totalDefaultColumns + appColumns.length,
          );

          for (const columnName of [
            ...defaultInventoryColumns,
            ...appColumns,
          ]) {
            await expect(
              page.locator('th').filter({ hasText: new RegExp(columnName) }),
            ).toBeVisible({ timeout: 10000 });
          }
        });
      },
    );
  }

  for (const { name, appColumns } of columnSortableTestCases) {
    test(
      `User can sort by ${name} columns`,
      { tag: ['@inventory-views'] },
      async ({ page }) => {
        const modal = columnManagementModal(page);

        await test.step(`Open Manage Columns and apply ${name} columns`, async () => {
          await modal.open();

          // For Inventory columns, unselect some default columns to reduce table width
          const columnsToUnselect = ['OS', 'Last seen', 'Tags', 'Workspace'];
          for (const columnName of columnsToUnselect) {
            await modal.disableColumn(columnName);
          }

          for (const column of appColumns) {
            await modal.enableColumn(column.name);
          }

          await modal.save();

          const expectedColumnCount =
            totalDefaultColumns + appColumns.length - 4; // -4 for unselected columns

          const visibleHeaders = page.locator('th').filter({ hasText: /.+/ });
          await expect(visibleHeaders).toHaveCount(expectedColumnCount);
        });

        // Test sorting for each column in the app
        for (const column of appColumns) {
          await test.step(`Sort by ${column.name} in ascending order and validate`, async () => {
            const columnHeader = page
              .locator('button.pf-v6-c-table__button')
              .filter({ hasText: new RegExp(`^${column.name}$`) });
            await expect(columnHeader).toBeVisible();

            // Scroll table horizontally to bring column into view
            await scrollColumnIntoView(columnHeader);

            // Click until we reach ascending sort (max 3 clicks)
            for (let attempt = 0; attempt < 3; attempt++) {
              const currentSort = await columnHeader
                .locator('..')
                .getAttribute('aria-sort');

              if (currentSort === 'ascending') {
                break;
              }

              // Use JavaScript click to bypass sticky column interference
              await columnHeader.evaluate((button) =>
                (button as HTMLElement).click(),
              );

              // Wait for skeleton table to disappear after sort
              await expect(
                page.locator('[data-ouia-component-id="SkeletonTable"]'),
              ).toBeHidden({ timeout: 10000 });
            }

            await validateSortDirection(page, columnHeader, 'ascending');
            await validateDataColumnSortOrder(page, column.name, 'ascending');
          });

          await test.step(`Sort by ${column.name} in descending order and validate`, async () => {
            const columnHeader = page
              .locator('button.pf-v6-c-table__button')
              .filter({ hasText: new RegExp(`^${column.name}$`) });

            // Scroll table horizontally to bring column into view
            await scrollColumnIntoView(columnHeader);

            // Use JavaScript click to bypass sticky column interference
            await columnHeader.evaluate((button) =>
              (button as HTMLElement).click(),
            );

            // Wait for skeleton table to disappear after sort
            await expect(
              page.locator('[data-ouia-component-id="SkeletonTable"]'),
            ).toBeHidden({ timeout: 10000 });

            await validateSortDirection(page, columnHeader, 'descending');
            await validateDataColumnSortOrder(page, column.name, 'descending');
          });
        }
      },
    );
  }

  test(
    'Sticky columns remain visible during horizontal scroll',
    { tag: ['@inventory-views'] },
    async ({ page }) => {
      const modal = columnManagementModal(page);

      // Locators for sticky columns - declared once and reused throughout the test
      const checkboxHeader = page.locator('th').first();
      // The Name header now also contains the user-resize handle and its
      // screen-reader announcements (RHINENG-34467), so its text is no longer
      // exactly "Name". Anchor on the resize handle's stable aria-label, with
      // the exact-text match as a fallback for whenever the resize feature is
      // not rendered (same .or() pattern as the sort-by-name test).
      const nameHeader = page
        .locator('th')
        .filter({
          has: page.getByRole('button', { name: 'Resize name column' }),
        })
        .or(page.locator('th').filter({ hasText: new RegExp('^Name$') }));
      const actionsHeader = page
        .locator('th')
        .filter({ hasText: /Actions/ })
        .last();

      // Locator for a non-sticky column to verify actual scrolling
      // Using "OS" which is a default column that should scroll out when we scroll right
      const nonStickyColumn = page
        .locator('th')
        .filter({ hasText: new RegExp('^OS$') });

      await test.step('Enable all columns via Bulk Select to create horizontal scroll', async () => {
        await modal.open();

        await modal.bulkSelectCheckbox.check();
        const columns = Object.fromEntries(await modal.columns);
        for (const columnName of allColumns) {
          expect(columns[columnName]).toBe(true);
        }

        await modal.save();

        // Wait for table to load
        await expect(
          page.locator('[data-ouia-component-id="SkeletonTable"]'),
        ).toBeHidden({ timeout: 10000 });
      });

      await test.step('Verify table is horizontally scrollable', async () => {
        const isScrollable = await isTableHorizontallyScrollable(page);
        expect(isScrollable).toBe(true);
      });

      await test.step('Scroll to maximum right and verify sticky columns still visible', async () => {
        // Scroll to the far right
        await scrollTableToPosition(page, 1);

        // All sticky columns should still be visible in viewport
        await expect(checkboxHeader).toBeInViewport();
        await expect(nameHeader).toBeInViewport();
        await expect(actionsHeader).toBeInViewport();

        // The left non-sticky column should still be out of viewport
        // (proving scroll position maintained and didn't reset)
        await expect(nonStickyColumn).toBeVisible(); // Exists in DOM
        await expect(nonStickyColumn).not.toBeInViewport(); // But not in viewport
      });
    },
  );
});

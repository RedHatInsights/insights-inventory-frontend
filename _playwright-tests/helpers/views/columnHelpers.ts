import { expect } from '@playwright/test';
import { type Page, type Locator } from '@playwright/test';
import { parseLastSeenToDays } from '../filterHelpers';
import { columnManagementModal } from './columnManagementModal';

export { columnManagementModal } from './columnManagementModal';

const NOT_AVAILABLE = '--';

// Placeholder rendered by the Recommendations column when a system has zero counts
// across all four severities. See AdvisorRecommendations.tsx.
const NO_RECOMMENDATIONS = 'No recommendations';

const SKELETON_TABLE = '[data-ouia-component-id="SkeletonTable"]';

// Default columns from inventory/columnDefinitions.tsx
export const defaultInventoryColumns = [
  'Name',
  'Workspace',
  'Tags',
  'OS',
  'Last seen',
];

// Default columns for All systems view (system view)
// Note: Tags is excluded from this array because it's a special column that's always visible by default
// but not included in the minimal set of columns for testing custom views.
export const allSystemsColumns = ['Name', 'Workspace', 'OS', 'Last seen'];

// Total columns includes checkbox (first) and per-row actions (last)
export const totalDefaultColumns = defaultInventoryColumns.length + 2;

/**
 * Returns visible inventory column header names in left-to-right table order.
 */
export async function getVisibleInventoryColumnOrder(
  page: Page,
): Promise<string[]> {
  const headerTexts = (await page.locator('th').allTextContents()).map((text) =>
    text.trim(),
  );

  return headerTexts
    .map((text, index) => ({
      index,
      column: defaultInventoryColumns.find((name) =>
        new RegExp(name).test(text),
      ),
    }))
    .filter(
      (item): item is { index: number; column: string } =>
        item.column !== undefined,
    )
    .sort((a, b) => a.index - b.index)
    .map((item) => item.column);
}

/**
 * Asserts a column is hidden and the table has one fewer visible header than default.
 * Retries via toPass to allow persisted column prefs to load after navigation/reload.
 */
export async function expectInventoryColumnHidden(
  page: Page,
  columnName: string,
) {
  const visibleHeaders = page.locator('th').filter({ hasText: /.+/ });
  const columnHeader = page
    .locator('th')
    .filter({ hasText: new RegExp(`^${columnName}$`) });

  await expect(async () => {
    await expect(columnHeader).toBeHidden();
    await expect(visibleHeaders).toHaveCount(totalDefaultColumns - 1);
  }).toPass({ timeout: 30000 });
}

export const inventoryColumns = [
  'Created',
  'Workload',
  'Status',
  'Vendor',
  'Infrastructure',
  'Data collector',
];

export const advisorColumns = ['Recommendations', 'Incidents'];

export const complianceColumns = ['Last compliance scan', 'Policies'];

export const patchColumns = [
  'Installable advisories',
  'Installed packages',
  'Template',
];

export const malwareColumns = [
  'Last malware status',
  'Total malware matches',
  'Last malware scan',
];

export const vulnerabilityColumns = [
  'Vulnerabilities',
  'Critical CVEs',
  'Important CVEs',
  'CVEs with security rules',
  'CVEs with known exploits',
];

export const allColumns = [
  ...advisorColumns,
  ...complianceColumns,
  ...patchColumns,
  ...malwareColumns,
  ...inventoryColumns,
  ...vulnerabilityColumns,
];

/** @deprecated Use columnManagementModal(page).open() */
export const openManageColumnsModal = (page: Page, timeout = 45000) =>
  columnManagementModal(page).open(timeout);

/**
 * Checks if the systems table is horizontally scrollable.
 *  @param page - The Playwright page instance.
 *  @returns    - True if the table is scrollable, false otherwise.
 */
export async function isTableHorizontallyScrollable(
  page: Page,
): Promise<boolean> {
  return await page.evaluate(() => {
    // The scrollport is PatternFly's InnerScrollContainer wrapping the table
    // (the table itself carries the scroll-layout modifier class).
    const scrollContainer = document
      .querySelector('.ins-c-systems-view-table--scroll-layout')
      ?.closest('.pf-v6-c-scroll-inner-wrapper');
    if (!scrollContainer) return false;
    return scrollContainer.scrollWidth > scrollContainer.clientWidth;
  });
}

/**
 * Scrolls the table horizontally to a specific position.
 *  @param page     - The Playwright page instance.
 *  @param position - Position to scroll to (0 = left, 0.5 = middle, 1 = right).
 */
export async function scrollTableToPosition(page: Page, position: number) {
  await page.evaluate((pos) => {
    const scrollContainer = document
      .querySelector('.ins-c-systems-view-table--scroll-layout')
      ?.closest('.pf-v6-c-scroll-inner-wrapper');
    if (scrollContainer) {
      scrollContainer.scrollLeft = scrollContainer.scrollWidth * pos;
    }
  }, position);
}

/**
 * Scrolls the table horizontally to bring a column into view, avoiding sticky column interference.
 *  @param element - The element to scroll into view (column header button or table cell).
 */
export async function scrollColumnIntoView(element: Locator) {
  await element.evaluate((el) => {
    const cell = el.closest('th') || el.closest('td');
    const scrollContainer = document
      .querySelector('.ins-c-systems-view-table--scroll-layout')
      ?.closest('.pf-v6-c-scroll-inner-wrapper');
    if (!cell || !scrollContainer) return;

    const containerRect = scrollContainer.getBoundingClientRect();

    // Effective left boundary: right edge of the sticky-left border column (Name column).
    // Without this, scrolling right can push the target cell behind the sticky Name column.
    const stickyLeftCell = scrollContainer.querySelector(
      '.pf-v6-c-table__sticky-cell.pf-m-border-right',
    );
    const leftBound = stickyLeftCell
      ? stickyLeftCell.getBoundingClientRect().right
      : containerRect.left;

    // Effective right boundary: left edge of the sticky-right action column.
    const stickyRightCell = scrollContainer.querySelector(
      '.pf-v6-c-table__action.pf-v6-c-table__sticky-cell',
    );
    const rightBound = stickyRightCell
      ? stickyRightCell.getBoundingClientRect().left
      : containerRect.right;

    const MARGIN = 20;

    // Step 1: scroll right if cell's right edge overflows the effective right boundary.
    const rightOverflow =
      cell.getBoundingClientRect().right - rightBound + MARGIN;
    if (rightOverflow > 0) {
      scrollContainer.scrollLeft += rightOverflow;
    }

    // Step 2: after the potential right-scroll, check if the cell's left edge is still
    // hidden behind the sticky left column. getBoundingClientRect() forces a reflow so
    // the value reflects the updated scrollLeft.
    const leftUnderflow =
      leftBound - cell.getBoundingClientRect().left + MARGIN;
    if (leftUnderflow > 0) {
      scrollContainer.scrollLeft -= leftUnderflow;
    }
  });
}

/**
 * Validates that the column is sorted in the expected direction.
 *  @param page         - The Playwright page instance.
 *  @param columnHeader - The column header button locator.
 *  @param direction    - Expected sort direction ('ascending' or 'descending').
 */
export async function validateSortDirection(
  page: Page,
  columnHeader: Locator,
  direction: 'ascending' | 'descending',
) {
  await expect(page).toHaveURL(/order_by=|sort=/);
  await expect(async () => {
    const finalSort = await columnHeader
      .locator('..')
      .getAttribute('aria-sort');
    expect(finalSort).toBe(direction);
  }).toPass({ timeout: 5000 });
}

/**
 * Clicks a column header until it reaches the requested sort direction.
 * A column can start unsorted, ascending or descending, so this may take up to
 * two clicks.
 *  @param page       - The Playwright page instance.
 *  @param columnName - The name of the column to sort by.
 *  @param direction  - Target direction ('ascending' or 'descending').
 */
export async function sortByColumn(
  page: Page,
  columnName: string,
  direction: 'ascending' | 'descending',
) {
  const columnHeader = page
    .locator('button.pf-v6-c-table__button')
    .filter({ hasText: new RegExp(`^${columnName}$`) });

  await expect(columnHeader).toBeVisible();
  await scrollColumnIntoView(columnHeader);

  for (let attempt = 0; attempt < 3; attempt++) {
    const currentSort = await columnHeader
      .locator('..')
      .getAttribute('aria-sort');

    if (currentSort === direction) {
      break;
    }

    // Use JavaScript click to bypass sticky column interference
    await columnHeader.evaluate((button) => (button as HTMLElement).click());

    await expect(page.locator(SKELETON_TABLE)).toBeHidden({ timeout: 10000 });
  }

  await validateSortDirection(page, columnHeader, direction);
}

/**
 * Asserts a column header's sort direction without asserting on the URL.
 *
 * A view's saved sort is restored from its configuration rather than from
 * search params, so after switching views the URL carries no sort param and
 * only the header's aria-sort reflects the active sort. Use this instead of
 * validateSortDirection wherever the sort did not come from a user click.
 *
 * Only one column is sorted at a time, so asserting the active column also
 * rules out every other column being sorted.
 *  @param page       - The Playwright page instance.
 *  @param columnName - The name of the column to check.
 *  @param direction  - Expected direction ('ascending' or 'descending').
 */
export async function expectColumnSortDirection(
  page: Page,
  columnName: string,
  direction: 'ascending' | 'descending',
) {
  await expect(page.locator(SKELETON_TABLE)).toBeHidden({ timeout: 10000 });

  await expect(
    page.getByRole('columnheader', { name: columnName }),
  ).toHaveAttribute('aria-sort', direction);
}

/**
 * Column validation type - defines how to validate a column's sort order.
 */
type ColumnValidationType = 'status' | 'date' | 'numeric';

/**
 * Column validation configuration.
 */
interface ColumnValidationConfig {
  type: ColumnValidationType;
  expectedOrder?: string[]; // For 'status' type
  ignoreValues?: string[]; // Values to skip (e.g., NOT_AVAILABLE)
}

/**
 * Column validation configurations for different columns.
 */
const COLUMN_VALIDATIONS: Record<string, ColumnValidationConfig> = {
  Status: {
    type: 'status',
    expectedOrder: ['Stale warning', 'Stale', 'Fresh'],
  },
  'Last malware scan': {
    type: 'date',
    ignoreValues: [NOT_AVAILABLE],
  },
  'Last compliance scan': {
    type: 'date',
    ignoreValues: [NOT_AVAILABLE],
  },
  Recommendations: {
    type: 'numeric',
    ignoreValues: [NOT_AVAILABLE],
  },
  Incidents: {
    type: 'numeric',
    ignoreValues: [NOT_AVAILABLE],
  },
  'Installable advisories': {
    type: 'numeric',
    ignoreValues: [NOT_AVAILABLE],
  },
  'Installed packages': {
    type: 'numeric',
    ignoreValues: [NOT_AVAILABLE],
  },
  Vulnerabilities: {
    type: 'numeric',
    ignoreValues: [NOT_AVAILABLE, 'No vulnerabilities'],
  },
  'Critical CVEs': {
    type: 'numeric',
    ignoreValues: [NOT_AVAILABLE],
  },
  'Important CVEs': {
    type: 'numeric',
    ignoreValues: [NOT_AVAILABLE],
  },
  'CVEs with security rules': {
    type: 'numeric',
    ignoreValues: [NOT_AVAILABLE],
  },
  'CVEs with known exploits': {
    type: 'numeric',
    ignoreValues: [NOT_AVAILABLE],
  },
};

/**
 * Validates column sorting order based on column type.
 *  @param page       - The Playwright page instance.
 *  @param columnName - The name of the column to validate.
 *  @param direction  - Sort direction ('ascending' or 'descending').
 */
export async function validateDataColumnSortOrder(
  page: Page,
  columnName: string,
  direction: 'ascending' | 'descending',
) {
  const config = COLUMN_VALIDATIONS[columnName];
  if (!config) {
    console.warn(`No validation config for column: ${columnName}`);
    return;
  }

  // Wait for table to update after sort (skeleton disappears when data is loaded)
  await expect(
    page.locator('[data-ouia-component-id="SkeletonTable"]'),
  ).toBeHidden();

  // Find the index of the column
  const headers = await page.locator('th').all();
  let columnIndex = -1;
  for (let i = 0; i < headers.length; i++) {
    const headerText = await headers[i].textContent();
    if (headerText?.includes(columnName)) {
      columnIndex = i;
      break;
    }
  }

  expect(columnIndex).toBeGreaterThan(-1);

  // Get all rows
  const rows = await page.locator('tbody tr').all();
  expect(rows.length).toBeGreaterThan(0);

  const columnValues: string[] = [];

  for (const row of rows) {
    const cells = await row.locator('td').all();
    if (cells.length > columnIndex) {
      const cellText = await cells[columnIndex].textContent();
      if (cellText) {
        const trimmedText = cellText.trim();
        // Skip ignored values like NOT_AVAILABLE
        if (
          !config.ignoreValues ||
          !config.ignoreValues.includes(trimmedText)
        ) {
          columnValues.push(trimmedText);
        }
      }
    }
  }

  // Validate based on column type
  if (config.type === 'status') {
    validateStatusOrder(columnValues, config.expectedOrder!, direction);
  } else if (config.type === 'date') {
    validateDateOrder(columnValues, direction);
  } else if (config.type === 'numeric') {
    if (columnName === 'Installable advisories') {
      validateInstallableAdvisoriesOrder(columnValues, direction);
    } else if (columnName === 'Recommendations') {
      validateRecommendationsOrder(columnValues, direction);
    } else if (columnName === 'Vulnerabilities') {
      validateVulnerabilitiesOrder(columnValues, direction);
    } else {
      validateNumericOrder(columnValues, direction);
    }
  }
}

/**
 * Validates status column order.
 *  @param values        - Array of status values from the table.
 *  @param expectedOrder - Expected order of status values.
 *  @param direction     - Sort direction ('ascending' or 'descending').
 */
function validateStatusOrder(
  values: string[],
  expectedOrder: string[],
  direction: 'ascending' | 'descending',
) {
  const orderToValidate =
    direction === 'descending' ? [...expectedOrder].reverse() : expectedOrder;

  let lastSeen = '';
  let currentOrderIndex = 0;

  for (const value of values) {
    if (value !== lastSeen) {
      const valueIndex = orderToValidate.indexOf(value);
      expect(valueIndex).toBeGreaterThanOrEqual(currentOrderIndex);
      currentOrderIndex = valueIndex;
      lastSeen = value;
    }
  }
}

/**
 * Validates date column order (ascending = oldest first, descending = newest first).
 *  @param values    - Array of date values from the table.
 *  @param direction - Sort direction ('ascending' or 'descending').
 */
function validateDateOrder(
  values: string[],
  direction: 'ascending' | 'descending',
) {
  let previousDays: number | null = null;

  for (const value of values) {
    const days = parseLastSeenToDays(value);

    if (days === -1) {
      console.warn(`Unable to parse date: "${value}"`);
      continue;
    }

    if (previousDays !== null) {
      if (direction === 'ascending') {
        // Ascending: oldest first (higher day values first)
        expect(days).toBeLessThanOrEqual(previousDays);
      } else {
        // Descending: newest first (lower day values first)
        expect(days).toBeGreaterThanOrEqual(previousDays);
      }
    }

    previousDays = days;
  }
}

/**
 * Validates numeric column order.
 *  @param values    - Array of numeric values from the table.
 *  @param direction - Sort direction ('ascending' or 'descending').
 */
function validateNumericOrder(
  values: string[],
  direction: 'ascending' | 'descending',
) {
  let previousValue: number | null = null;

  for (const value of values) {
    const numericValue = parseInt(value, 10);

    if (isNaN(numericValue)) {
      console.warn(`Unable to parse number: "${value}"`);
      continue;
    }

    if (previousValue !== null) {
      if (direction === 'ascending') {
        // Ascending: smallest first
        expect(numericValue).toBeGreaterThanOrEqual(previousValue);
      } else {
        // Descending: largest first
        expect(numericValue).toBeLessThanOrEqual(previousValue);
      }
    }

    previousValue = numericValue;
  }
}

/**
 * Validates Recommendations column order.
 *  @param values    - Array of values from the table.
 *  @param direction - Sort direction ('ascending' or 'descending').
 */
function validateRecommendationsOrder(
  values: string[],
  direction: 'ascending' | 'descending',
) {
  // Normalize to ascending severity so one partition check covers both directions.
  const ascending = direction === 'ascending' ? values : [...values].reverse();
  const firstWithRecs = ascending.findIndex((v) => v !== NO_RECOMMENDATIONS);

  // A whole page of zero-severity systems is a valid result in either direction.
  if (firstWithRecs === -1) return;

  expect(
    ascending.slice(firstWithRecs).every((v) => v !== NO_RECOMMENDATIONS),
  ).toBe(true);
}

/**
 * Validates Vulnerabilities column order.
 * The column displays severity icons (Critical, Important, Moderate, Low) but sorts by Critical CVE count.
 * Since icons display multiple values and may include fallback values (--), we skip detailed validation
 * and just verify the data changes across rows (not all the same value).
 *
 * TODO: Once backend provides moderate_cves and low_cves data and implements proper sorting,
 * update this to do full numeric validation by parsing the critical CVE count from the composite display.
 *
 *  @param values    - Array of values from the table.
 *  @param direction - Sort direction ('ascending' or 'descending').
 */
function validateVulnerabilitiesOrder(
  values: string[],
  direction: 'ascending' | 'descending',
) {
  // TODO: Temporary validation - replace with proper numeric validation once backend is ready.
  // For the new multi-icon Vulnerabilities column, the displayed values don't directly
  // correspond to the sort key (critical CVE count), so we just verify the column is sortable
  // by checking that not all values are identical
  const uniqueValues = new Set(values);
  expect(uniqueValues.size).toBeGreaterThan(1);
}

/**
 * Parses Installable advisories text to extract RHSA (security) count.
 * The column sorts by security advisories count (patch:advisories_rhsa_installable).
 *  @param text - Text from the cell (e.g., "No installable advisories" or "Security advisories 5 Bug fixes 3").
 *  @returns    - RHSA count, or 0 if "No installable advisories"
 */
function parseInstallableAdvisories(text: string): number {
  const trimmedText = text.trim();

  // "No installable advisories" means 0 security advisories
  if (trimmedText === 'No installable advisories') {
    return 0;
  }

  // Extract the first number that appears in the text (RHSA count is first when present)
  // The cell shows icons with counts, e.g., "Security advisories 5 Bug fixes 3"
  const match = trimmedText.match(/(\d+)/);
  if (match) {
    return parseInt(match[1], 10);
  }

  console.warn(`Unable to parse Installable advisories: "${text}"`);
  return -1;
}

/**
 * Validates Installable advisories column order.
 * This column sorts by RHSA (security advisories) count.
 *  @param values    - Array of values from the table.
 *  @param direction - Sort direction ('ascending' or 'descending').
 */
function validateInstallableAdvisoriesOrder(
  values: string[],
  direction: 'ascending' | 'descending',
) {
  let previousValue: number | null = null;

  for (const value of values) {
    const rhsaCount = parseInstallableAdvisories(value);

    if (rhsaCount === -1) {
      continue;
    }

    if (previousValue !== null) {
      if (direction === 'ascending') {
        // Ascending: smallest first
        expect(rhsaCount).toBeGreaterThanOrEqual(previousValue);
      } else {
        // Descending: largest first
        expect(rhsaCount).toBeLessThanOrEqual(previousValue);
      }
    }

    previousValue = rhsaCount;
  }
}

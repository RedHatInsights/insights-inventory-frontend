import React from 'react';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { bindContentColumns } from './columnDefinitions';
import { TestWrapper } from '../../../../Utilities/TestingUtilities';
import { ApiHostViewsGetHostViewsOrderByEnum } from '@redhat-cloud-services/host-inventory-client/ApiHostViewsGetHostViews';
import type { InventoryBindableItem } from '../inventory/columnDefinitions';

describe('bindContentColumns', () => {
  it('returns columns with unique keys', () => {
    const columns = bindContentColumns();
    const keys = columns.map((col) => col.key);

    const uniqueKeys = new Set(keys);
    expect(uniqueKeys.size).toBe(keys.length);

    expect(keys).toContain(
      ApiHostViewsGetHostViewsOrderByEnum.PatchadvisoriesRhsaInstallable,
    );
    expect(keys).toContain(
      ApiHostViewsGetHostViewsOrderByEnum.PatchpackagesInstalled,
    );
    expect(keys).toContain(
      ApiHostViewsGetHostViewsOrderByEnum.PatchtemplateName,
    );
  });

  it('returns 3 content columns in correct order', () => {
    const columns = bindContentColumns();

    expect(columns).toHaveLength(3);
    expect(columns[0].title).toMatchObject({
      props: { defaultMessage: 'Installable advisories' },
    });
    expect(columns[1].title).toMatchObject({
      props: { defaultMessage: 'Installed packages' },
    });
    expect(columns[2].title).toMatchObject({
      props: { defaultMessage: 'Template' },
    });
  });

  it('sets appName to "content" for all columns', () => {
    const columns = bindContentColumns();

    columns.forEach((col) => {
      expect(col.appName).toBe('content');
    });
  });

  it('defines minWidth on the Installable advisories column to prevent header truncation', () => {
    const columns = bindContentColumns();
    const installableAdvisoriesCol = columns.find(
      (col) =>
        col.key ===
        ApiHostViewsGetHostViewsOrderByEnum.PatchadvisoriesRhsaInstallable,
    );

    expect(installableAdvisoriesCol).toBeDefined();
    expect(installableAdvisoriesCol?.minWidth).toBe('12rem');
  });

  it('defines appropriate minWidth on all content columns', () => {
    const columns = bindContentColumns();

    const expectedMinWidths: Record<string, string> = {
      [ApiHostViewsGetHostViewsOrderByEnum.PatchadvisoriesRhsaInstallable]:
        '12rem',
      [ApiHostViewsGetHostViewsOrderByEnum.PatchpackagesInstalled]: '12rem',
      [ApiHostViewsGetHostViewsOrderByEnum.PatchtemplateName]: '9rem',
    };

    columns.forEach((col) => {
      expect(col.minWidth).toBe(expectedMinWidths[col.key]);
    });
  });

  it('extracts correct value from item via getValue', () => {
    const columns = bindContentColumns();
    const [advisoriesCol, packagesCol, templateCol] = columns;

    const mockPatchData = {
      advisories_rhsa_installable: 2,
    };
    const mockItem = {
      id: 'system-123',
      app_data: {
        patch: mockPatchData,
      },
    };

    expect(advisoriesCol.getValue(mockItem)).toEqual({
      appData: mockPatchData,
      systemId: 'system-123',
    });
    expect(packagesCol.getValue(mockItem)).toEqual({
      appData: mockPatchData,
      systemId: 'system-123',
    });
    expect(templateCol.getValue(mockItem)).toEqual(mockPatchData);
  });

  it('handles item with missing id and app_data via getValue', () => {
    const columns = bindContentColumns();
    const [advisoriesCol, packagesCol, templateCol] = columns;

    const emptyItem = {} as InventoryBindableItem;

    expect(advisoriesCol.getValue(emptyItem)).toEqual({
      appData: undefined,
      systemId: '',
    });
    expect(packagesCol.getValue(emptyItem)).toEqual({
      appData: undefined,
      systemId: '',
    });
    expect(templateCol.getValue(emptyItem)).toBeUndefined();
  });

  it('renders cell for Installable advisories column', () => {
    const columns = bindContentColumns();
    const advisoriesCol = columns.find(
      (col) =>
        col.key ===
        ApiHostViewsGetHostViewsOrderByEnum.PatchadvisoriesRhsaInstallable,
    )!;

    const value = {
      appData: {
        advisories_rhsa_installable: 3,
        advisories_rhba_installable: 0,
        advisories_rhea_installable: 0,
        advisories_other_installable: 0,
      },
      systemId: 'system-123',
    };

    render(<TestWrapper>{advisoriesCol.renderCell(value)}</TestWrapper>);
    expect(screen.getByText('3')).toBeInTheDocument();
  });
});

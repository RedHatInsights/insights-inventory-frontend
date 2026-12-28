import { useMemo } from 'react';
import { defineMessages, useIntl } from 'react-intl';
import type { SystemsViewExportConfig } from '../../components/SystemsView/export/types';
import type { SystemsViewItem } from '../../components/SystemsView/types';
import { useInventoryExportRequest } from './useInventoryExportRequest';

const allSystemsExportMessages = defineMessages({
  csv: {
    id: 'inventory.systems.export.all.csv',
    defaultMessage: 'Export all systems to CSV',
  },
  json: {
    id: 'inventory.systems.export.all.json',
    defaultMessage: 'Export all systems to JSON',
  },
});

/**
 * Export config for the stable systems table (InventoryHosts): keeps the
 * original/legacy interaction — exports ALL systems regardless of the
 * table's filters or sorting, with the legacy export field set. The labels
 * say so explicitly.
 *
 * The WYSIWYG export of the current view lives in `useWysiwygExportConfig`,
 * used by InventoryViews.
 */
export const useAllSystemsExportConfig = <TItem extends SystemsViewItem>() => {
  const requestExport = useInventoryExportRequest();
  const intl = useIntl();

  return useMemo<SystemsViewExportConfig<TItem>>(
    () => ({
      // Empty filters = the legacy request: the backend exports every system
      // in the org, ignoring the table state entirely.
      onExport: (format) => requestExport(format, {}),
      itemTexts: {
        csv: intl.formatMessage(allSystemsExportMessages.csv),
        json: intl.formatMessage(allSystemsExportMessages.json),
      },
    }),
    [intl, requestExport],
  );
};

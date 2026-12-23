import React, { useEffect, useMemo, useRef, useState } from 'react';
import { defineMessages, useIntl } from 'react-intl';
import {
  Dropdown,
  DropdownItem,
  DropdownList,
  MenuToggle,
  ToolbarGroup,
  ToolbarItem,
} from '@patternfly/react-core';
import { ExportIcon } from '@patternfly/react-icons';
import { useNotifications } from '@redhat-cloud-services/frontend-components-notifications/hooks';
import type {
  ExportFormat,
  SystemsViewExportConfig,
  SystemsViewExportState,
} from './export/types';
import type { SystemsViewItem } from './types';

const exportMessages = defineMessages({
  csv: {
    id: 'inventory.systems.export.csv',
    defaultMessage: 'Export to CSV',
  },
  json: {
    id: 'inventory.systems.export.json',
    defaultMessage: 'Export to JSON',
  },
  ariaLabel: {
    id: 'inventory.systems.export.aria-label',
    defaultMessage: 'Export',
  },
  preparingTitle: {
    id: 'inventory.systems.export.preparing.title',
    defaultMessage: 'Preparing export',
  },
  preparingDescription: {
    id: 'inventory.systems.export.preparing.description',
    defaultMessage: 'Once complete, your download will start automatically.',
  },
  downloadingTitle: {
    id: 'inventory.systems.export.downloading.title',
    defaultMessage: 'Downloading export',
  },
  failureTitle: {
    id: 'inventory.systems.export.failure.title',
    defaultMessage: 'Couldn’t download export',
  },
  failureDescription: {
    id: 'inventory.systems.export.failure.description',
    defaultMessage: 'Reinitiate this export to try again.',
  },
});

interface SystemsViewExportProps<TItem extends SystemsViewItem> {
  exportConfig: SystemsViewExportConfig<TItem>;
  exportState: SystemsViewExportState<TItem>;
}

/**
 * The export menu for SystemsView. Rendered only when the host provides an
 * export config. Owns the toast lifecycle around the consumer's `onExport`
 * so every export mechanism (export service or client-side) gets the same
 * preparing → downloaded / failed experience.
 *
 * The toasts live in a global store that outlives this component: when the
 * table unmounts mid-export the download never runs, so the pending toast
 * is removed and no outcome is reported.
 */
export const SystemsViewExport = <TItem extends SystemsViewItem>({
  exportConfig,
  exportState,
}: SystemsViewExportProps<TItem>) => {
  const intl = useIntl();
  const [isOpen, setIsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const { addNotification, removeNotification, notifications } =
    useNotifications();
  const isMounted = useRef(true);
  const exportToastTitles = useMemo(
    () => [
      intl.formatMessage(exportMessages.preparingTitle),
      intl.formatMessage(exportMessages.downloadingTitle),
      intl.formatMessage(exportMessages.failureTitle),
    ],
    [intl],
  );
  // Kept current for the unmount cleanup below.
  const latestNotifications = useRef(notifications);

  useEffect(() => {
    latestNotifications.current = notifications;
  }, [notifications]);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      // Drop any export toast left behind by an in-flight export so it
      // cannot keep promising a download that will never happen.
      latestNotifications.current
        .filter((notification) =>
          exportToastTitles.includes(String(notification.title)),
        )
        .forEach((notification) => removeNotification(notification.id));
    };
  }, [exportToastTitles, removeNotification]);

  const itemTexts = {
    csv: exportConfig.itemTexts?.csv ?? intl.formatMessage(exportMessages.csv),
    json:
      exportConfig.itemTexts?.json ?? intl.formatMessage(exportMessages.json),
  };
  const isDisabledByConfig =
    typeof exportConfig.isDisabled === 'function'
      ? exportConfig.isDisabled(exportState)
      : exportConfig.isDisabled;
  const isDisabled = isDisabledByConfig || isExporting;

  const replaceExportToasts = (
    config: Parameters<typeof addNotification>[0],
  ) => {
    notifications
      .filter((notification) =>
        exportToastTitles.includes(String(notification.title)),
      )
      .forEach((notification) => removeNotification(notification.id));
    addNotification(config);
  };

  const onSelect = async (_event: unknown, format?: ExportFormat) => {
    setIsOpen(false);
    // The federated module resolves a missing onExport to the inventory
    // all-systems export; this guard covers direct users of the raw
    // component that pass a config without one.
    if (!format || isDisabled || !exportConfig.onExport) {
      return;
    }

    setIsExporting(true);
    replaceExportToasts({
      variant: 'info',
      title: intl.formatMessage(exportMessages.preparingTitle),
      description: intl.formatMessage(exportMessages.preparingDescription),
    });
    try {
      await exportConfig.onExport(format, exportState);
      // The request hook resolves quietly when its host unmounted mid-export
      // (the download never ran) — only report success while still mounted.
      if (isMounted.current) {
        replaceExportToasts({
          variant: 'success',
          title: intl.formatMessage(exportMessages.downloadingTitle),
        });
      }
    } catch {
      if (isMounted.current) {
        replaceExportToasts({
          variant: 'danger',
          title: intl.formatMessage(exportMessages.failureTitle),
          description: intl.formatMessage(exportMessages.failureDescription),
        });
      }
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <ToolbarGroup variant="action-group-plain">
      <ToolbarItem>
        <Dropdown
          onSelect={onSelect}
          toggle={(toggleRef) => (
            <MenuToggle
              ref={toggleRef}
              aria-label={intl.formatMessage(exportMessages.ariaLabel)}
              ouiaId="Export"
              variant="plain"
              onClick={() => setIsOpen(!isOpen)}
              isExpanded={isOpen}
              icon={<ExportIcon />}
            />
          )}
          isOpen={isOpen}
          onOpenChange={(isOpen) => setIsOpen(isOpen)}
        >
          <DropdownList>
            <DropdownItem value="csv" isDisabled={isDisabled}>
              {itemTexts.csv}
            </DropdownItem>
            <DropdownItem value="json" isDisabled={isDisabled}>
              {itemTexts.json}
            </DropdownItem>
          </DropdownList>
        </Dropdown>
      </ToolbarItem>
    </ToolbarGroup>
  );
};

import { useIntl } from 'react-intl';
import { sharedMessages } from '../../../../i18n/sharedMessages';
import { useAddNotification } from '@redhat-cloud-services/frontend-components-notifications/hooks';
import { useCallback, useState } from 'react';
import {
  EXPORT_SERVICE_PATH,
  EXPORT_FILE_FORMAT,
} from '../../../../services/exportService/constants';
import {
  buildExportRequestJson,
  downloadFile,
} from '../../../../services/exportService/helpers';
import useExportApi from '../../../../services/exportService/useExportApi';
import useExportDownloadCheck from '../../../../services/exportService/useExportDownloadCheck';

/**
 * A hook encapsulating functionality to provide an export configuration for the InventoryTable to request an export.
 *
 *  @param   {object} [options]         Options
 *  @param   {object} [options.filters] (unused) Filters currently active in the InventoryTable and passed along to the export request
 *  @param   {object} [options.axios]   Axios instance
 *
 *  @returns {object}                   [exportConfig] An object to pass to exportConfig
 *
 */
const useInventoryExport = ({ filters = {}, axios } = {}) => {
  const intl = useIntl();
  const { create } = useExportApi(axios);
  const addNotification = useAddNotification();
  const [isDisabled, setIsDisabled] = useState(false);
  const onError = () => {
    addNotification({
      id: 'inventory-export-error',
      variant: 'danger',
      title: intl.formatMessage(sharedMessages.legacyExportError),
    });
  };
  const checkForDownload = useExportDownloadCheck({
    axios,
    onDownloadAvailable: async (exportToDownload) => {
      try {
        await downloadFile(
          EXPORT_SERVICE_PATH + '/exports/' + exportToDownload.id,
          {
            format: EXPORT_FILE_FORMAT,
          },
        );
        addNotification({
          id: 'inventory-export-download',
          variant: 'success',
          title: intl.formatMessage(sharedMessages.legacyExportDownloading),
        });
      } catch {
        onError();
      } finally {
        setIsDisabled(false);
      }
    },
    onError,
  });

  const onSelect = useCallback(
    (_, format) => {
      setIsDisabled(true);
      create(buildExportRequestJson(filters, format), {
        onError,
        onSuccess: (data) => {
          addNotification({
            id: 'inventory-export-success',
            variant: 'info',
            title: intl.formatMessage(sharedMessages.legacyExportPreparing),
          });
          checkForDownload(data.id);
        },
      });
    },
    [filters, intl, setIsDisabled],
  );

  return {
    itemTexts: {
      csv: intl.formatMessage(sharedMessages.legacyExportCsv),
      json: intl.formatMessage(sharedMessages.legacyExportJson),
    },
    onSelect,
    isDisabled,
  };
};

export default useInventoryExport;

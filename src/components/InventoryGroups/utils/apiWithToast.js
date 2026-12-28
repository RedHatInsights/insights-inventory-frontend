import { useAddNotification } from '@redhat-cloud-services/frontend-components-notifications/hooks';
import { useIntl } from 'react-intl';
import { workspaceMessages } from '../messages';

const useApiWithToast = () => {
  const addNotification = useAddNotification();
  const intl = useIntl();

  return (api, statusMessages) => {
    const hasSuccess = statusMessages?.onSuccess;
    const hasInfo = statusMessages?.onInfo;
    if (!statusMessages) {
      statusMessages = {
        onSuccess: {
          title: intl.formatMessage(workspaceMessages.success),
          description: intl.formatMessage(
            workspaceMessages.genericSuccessDescription,
          ),
        },
        onError: {
          title: intl.formatMessage(workspaceMessages.error),
          description: intl.formatMessage(
            workspaceMessages.genericErrorDescription,
          ),
        },
      };
    }
    const fetchData = async () => {
      try {
        const response = await api();
        if (hasInfo)
          addNotification({
            variant: 'info',
            ...statusMessages.onInfo,
          });
        if (hasSuccess)
          addNotification({
            variant: 'success',
            ...statusMessages.onSuccess,
          });
        return response;
      } catch (err) {
        addNotification({
          variant: 'danger',
          ...statusMessages.onError,
          // Add error message from API, if present
          description: err?.Title
            ? `${statusMessages.onError.description}: ${err.Title}`
            : statusMessages.onError.description,
        });
        return err;
      }
    };
    return fetchData();
  };
};

export default useApiWithToast;

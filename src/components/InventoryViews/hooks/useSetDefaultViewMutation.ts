import { useIntl } from 'react-intl';
import { savedViewMessages } from '../messages';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAddNotification } from '@redhat-cloud-services/frontend-components-notifications/hooks';
import { setDefaultViewApi } from '../../../api/inventoryViewsApi';

export const useSetDefaultViewMutation = () => {
  const intl = useIntl();
  const queryClient = useQueryClient();
  const addNotification = useAddNotification();

  return useMutation({
    mutationFn: (viewId: string) => setDefaultViewApi(viewId),
    onSuccess: async (view) => {
      addNotification({
        variant: 'success',
        title: intl.formatMessage(savedViewMessages.setDefaultSuccess, {
          viewName: view.name,
        }),
        dismissable: true,
      });
      await queryClient.invalidateQueries({ queryKey: ['views'] });
    },
    onError: (error) => {
      console.error(error);
      addNotification({
        variant: 'danger',
        title: intl.formatMessage(savedViewMessages.setDefaultError),
        description:
          error instanceof Error
            ? error.message
            : intl.formatMessage(savedViewMessages.unexpectedError),
        dismissable: true,
      });
    },
  });
};

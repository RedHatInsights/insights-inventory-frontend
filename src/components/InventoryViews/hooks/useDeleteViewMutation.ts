import { useIntl } from 'react-intl';
import { savedViewMessages } from '../messages';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAddNotification } from '@redhat-cloud-services/frontend-components-notifications/hooks';
import { deleteViewApi } from '../../../api/inventoryViewsApi';

export const useDeleteViewMutation = () => {
  const intl = useIntl();
  const queryClient = useQueryClient();
  const addNotification = useAddNotification();

  return useMutation({
    mutationFn: deleteViewApi,
    onSuccess: () => {
      addNotification({
        variant: 'success',
        title: intl.formatMessage(savedViewMessages.deleteSuccess),
        dismissable: true,
      });

      void queryClient.invalidateQueries({ queryKey: ['views'] });
    },
    onError: (error) => {
      console.error(error);
      addNotification({
        variant: 'danger',
        title: intl.formatMessage(savedViewMessages.deleteError),
        description:
          error instanceof Error
            ? error.message
            : intl.formatMessage(savedViewMessages.unexpectedError),
        dismissable: true,
      });
    },
  });
};

import { useIntl } from 'react-intl';
import { savedViewMessages } from '../messages';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAddNotification } from '@redhat-cloud-services/frontend-components-notifications/hooks';
import type { UpdateViewRequest } from '../../../api/inventoryViewsApi';
import { updateViewApi } from '../../../api/inventoryViewsApi';

export const useUpdateViewMutation = () => {
  const intl = useIntl();
  const queryClient = useQueryClient();
  const addNotification = useAddNotification();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateViewRequest }) =>
      updateViewApi(id, data),
    onSuccess: async (updatedView) => {
      addNotification({
        variant: 'success',
        title: intl.formatMessage(savedViewMessages.updateSuccess, {
          viewName: updatedView.name,
        }),
        dismissable: true,
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['views'] }),
        queryClient.invalidateQueries({ queryKey: ['view', updatedView.id] }),
      ]);
    },
    onError: (error) => {
      console.error(error);
      addNotification({
        variant: 'danger',
        title: intl.formatMessage(savedViewMessages.updateError),
        description:
          error instanceof Error
            ? error.message
            : intl.formatMessage(savedViewMessages.unexpectedError),
        dismissable: true,
      });
    },
  });
};

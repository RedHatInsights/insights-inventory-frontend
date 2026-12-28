import { useMutation } from '@tanstack/react-query';
import { useAddNotification } from '@redhat-cloud-services/frontend-components-notifications/hooks';
import { defineMessages, useIntl, type IntlShape } from 'react-intl';
import { deleteSystemsById } from '../../InventoryTable/utils/api';
import { getDeleteErrorDescription } from '../../InventoryTable/utils/errorUtils';
import { type System } from '../../InventoryViews/hostsQueryOptions';
import { useMemo } from 'react';
import { systemMutationMessages } from './mutationMessages';

const deleteMessages = defineMessages({
  initiatedTitle: {
    id: 'inventory.systems.actions.delete.initiated.title',
    defaultMessage: 'Delete operation initiated',
  },
  initiatedDescription: {
    id: 'inventory.systems.actions.delete.initiated.description',
    defaultMessage: 'Removal of {displayName} started.',
  },
  initiatedPluralDescription: {
    id: 'inventory.systems.actions.delete.initiated.plural-description',
    defaultMessage:
      'Removal of {count, plural, one {# system} other {# systems}} started.',
  },
  finishedTitle: {
    id: 'inventory.systems.actions.delete.finished.title',
    defaultMessage: 'Delete operation finished',
  },
  finishedDescription: {
    id: 'inventory.systems.actions.delete.finished.description',
    defaultMessage: '{displayName} has been successfully removed.',
  },
  finishedPluralDescription: {
    id: 'inventory.systems.actions.delete.finished.plural-description',
    defaultMessage:
      '{count, plural, one {# system has been successfully removed.} other {# systems have been successfully removed.}}',
  },
  failedTitle: {
    id: 'inventory.systems.actions.delete.failed.title',
    defaultMessage: 'System(s) failed to be removed from Inventory',
  },
  noSystemsSelectedDescription: {
    id: 'inventory.systems.actions.delete.no-systems-selected.description',
    defaultMessage: 'Please select at least one system to delete.',
  },
});

interface UseDeleteSystemsMutationParams {
  systems: System[];
  onInvalidate: () => void | Promise<void>;
  onSuccess?: () => void;
  onError?: () => void;
  onMutate?: () => void;
}

const getDisplayName = (systems: System[], intl: IntlShape): string =>
  systems[0]?.display_name ??
  intl.formatMessage(systemMutationMessages.genericSystem);

export const useDeleteSystemsMutation = ({
  systems,
  onInvalidate,
  onSuccess,
  onError,
  onMutate,
}: UseDeleteSystemsMutationParams) => {
  const intl = useIntl();
  const addNotification = useAddNotification();

  const displayName = useMemo(
    () => getDisplayName(systems, intl),
    [systems, intl],
  );

  const deleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      return await deleteSystemsById(ids);
    },
    onMutate: () => {
      onMutate?.();
      addNotification({
        variant: 'info',
        title: intl.formatMessage(deleteMessages.initiatedTitle),
        description:
          systems.length > 1
            ? intl.formatMessage(deleteMessages.initiatedPluralDescription, {
                count: systems.length,
              })
            : intl.formatMessage(deleteMessages.initiatedDescription, {
                displayName,
              }),
        dismissable: true,
      });
    },
    onSuccess: async () => {
      onSuccess?.();
      addNotification({
        variant: 'success',
        title: intl.formatMessage(deleteMessages.finishedTitle),
        description:
          systems.length > 1
            ? intl.formatMessage(deleteMessages.finishedPluralDescription, {
                count: systems.length,
              })
            : intl.formatMessage(deleteMessages.finishedDescription, {
                displayName,
              }),
        dismissable: true,
      });

      await onInvalidate();
    },
    onError: async (error) => {
      onError?.();
      console.error(error);
      addNotification({
        variant: 'danger',
        title: intl.formatMessage(deleteMessages.failedTitle),
        description: getDeleteErrorDescription(
          error,
          intl.formatMessage(systemMutationMessages.requestFailedDescription),
        ),
        dismissable: true,
      });

      await onInvalidate();
    },
  });

  const onDeleteConfirm = () => {
    if (systems.length === 0) {
      addNotification({
        variant: 'warning',
        title: intl.formatMessage(
          systemMutationMessages.noSystemsSelectedTitle,
        ),
        description: intl.formatMessage(
          deleteMessages.noSystemsSelectedDescription,
        ),
        dismissable: true,
      });
      return;
    }

    const systemIds = systems
      .map((system) => system.id)
      .filter((id): id is string => id !== undefined);

    deleteMutation.mutate(systemIds);
  };

  return { onDeleteConfirm };
};

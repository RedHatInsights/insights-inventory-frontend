import { useMutation } from '@tanstack/react-query';
import { useAddNotification } from '@redhat-cloud-services/frontend-components-notifications/hooks';
import { defineMessages, useIntl, type IntlShape } from 'react-intl';
import { type System } from '../../InventoryViews/hostsQueryOptions';
import { useMemo } from 'react';
import { patchHostById } from '../../../api/hostInventoryApiTyped';
import { PatchHostIn } from '@redhat-cloud-services/host-inventory-client';
import { systemMutationMessages } from './mutationMessages';

const patchMessages = defineMessages({
  initiatedTitle: {
    id: 'inventory.systems.actions.patch.initiated.title',
    defaultMessage: 'Edit display name operation initiated',
  },
  initiatedDescription: {
    id: 'inventory.systems.actions.patch.initiated.description',
    defaultMessage: 'Edit of {displayName} started.',
  },
  initiatedPluralDescription: {
    id: 'inventory.systems.actions.patch.initiated.plural-description',
    defaultMessage:
      'Edit of {count, plural, one {# system} other {# systems}} started.',
  },
  finishedTitle: {
    id: 'inventory.systems.actions.patch.finished.title',
    defaultMessage: 'Edit display name operation finished',
  },
  finishedDescription: {
    id: 'inventory.systems.actions.patch.finished.description',
    defaultMessage: 'Display name has been changed to {displayName}',
  },
  failedTitle: {
    id: 'inventory.systems.actions.patch.failed.title',
    defaultMessage: 'Display name failed to be changed',
  },
  noSystemsSelectedDescription: {
    id: 'inventory.systems.actions.patch.no-systems-selected.description',
    defaultMessage: 'Please select at least one system to patch.',
  },
});

interface UsePatchSystemsMutationParams {
  systems: System[];
  onInvalidate: () => void | Promise<void>;
  onSuccess?: () => void;
  onError?: () => void;
  onMutate?: () => void;
}

const getDisplayName = (systems: System[], intl: IntlShape): string =>
  systems[0]?.display_name ??
  intl.formatMessage(systemMutationMessages.genericSystem);

export const usePatchSystemsMutation = ({
  systems,
  onInvalidate,
  onSuccess,
  onError,
  onMutate,
}: UsePatchSystemsMutationParams) => {
  const intl = useIntl();
  const addNotification = useAddNotification();

  const displayName = useMemo(
    () => getDisplayName(systems, intl),
    [systems, intl],
  );

  const patchMutation = useMutation<
    void,
    Error,
    { ids: string[]; fields: PatchHostIn }
  >({
    mutationFn: async ({ ids, fields }) => {
      await patchHostById({
        hostIdList: ids,
        patchHostIn: fields,
      });
    },

    onMutate: () => {
      onMutate?.();
      addNotification({
        variant: 'info',
        title: intl.formatMessage(patchMessages.initiatedTitle),
        description:
          systems.length > 1
            ? intl.formatMessage(patchMessages.initiatedPluralDescription, {
                count: systems.length,
              })
            : intl.formatMessage(patchMessages.initiatedDescription, {
                displayName,
              }),
        dismissable: true,
      });
    },
    onSuccess: async (_data, variables) => {
      onSuccess?.();
      const newDisplayName = variables?.fields?.display_name;

      addNotification({
        variant: 'success',
        title: intl.formatMessage(patchMessages.finishedTitle),
        description: intl.formatMessage(patchMessages.finishedDescription, {
          displayName: newDisplayName,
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
        title: intl.formatMessage(patchMessages.failedTitle),
        description: intl.formatMessage(
          systemMutationMessages.requestFailedDescription,
        ),
        dismissable: true,
      });
    },
  });

  const onPatchConfirm = (name: string) => {
    if (systems.length === 0) {
      addNotification({
        variant: 'warning',
        title: intl.formatMessage(
          systemMutationMessages.noSystemsSelectedTitle,
        ),
        description: intl.formatMessage(
          patchMessages.noSystemsSelectedDescription,
        ),
        dismissable: true,
      });
      return;
    }

    const systemIds = systems
      .map((system) => system.id)
      .filter((id): id is string => id !== undefined);

    patchMutation.mutate({ ids: systemIds, fields: { display_name: name } });
  };

  return { onPatchConfirm };
};

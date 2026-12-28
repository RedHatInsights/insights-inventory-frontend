import { useIntl } from 'react-intl';
import { sharedMessages } from '../../i18n/sharedMessages';
import { useTagsFilter as tagsFilter } from '@redhat-cloud-services/frontend-components/FilterHooks';

export const useTagsFilter = (
  allTags = [],
  loaded = false,
  additionalTagsCount = 0,
  onShowMoreClick,
  stateMapper,
) => {
  const intl = useIntl();
  const {
    filter,
    chips,
    selectedTags,
    setValue,
    filterTagsBy,
    seFilterTagsBy,
    setFilterTagsBy = seFilterTagsBy,
  } = tagsFilter(
    allTags,
    loaded,
    additionalTagsCount,
    onShowMoreClick,
    stateMapper,
    'system',
  );

  return {
    tagsFilter: {
      label: intl.formatMessage(sharedMessages.tags),
      value: 'tags',
      type: 'group',
      placeholder: intl.formatMessage(sharedMessages.tagFilterPlaceholder),
      filterValues: {
        ...filter,
      },
    },
    tagsChip: chips,
    selectedTags,
    setSelectedTags: setValue,
    filterTagsBy,
    setFilterTagsBy,
  };
};

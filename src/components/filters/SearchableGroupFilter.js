import { useIntl } from 'react-intl';
import { sharedMessages } from '../../i18n/sharedMessages';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Badge,
  Divider,
  Flex,
  FlexItem,
  MenuToggle,
  TextInputGroup,
  TextInputGroupMain,
  Select /* data-codemods */,
  SelectList /* data-codemods */,
  SelectOption /* data-codemods */,
  Spinner,
} from '@patternfly/react-core';

import PropTypes from 'prop-types';

const VISIBLE_LIMIT = 10;

const SearchableGroupFilter = ({
  searchQuery,
  setSearchQuery,
  isLoading,
  isRemoteSearching = false,
  isSearchDebouncing = false,
  remoteSearchEnabled = false,
  isFetchingNextPage,
  hasNextPage,
  groups,
  fetchNextPage,
  selectedGroupNames,
  setSelectedGroupNames,
  showNoGroupOption,
  ungroupedWorkspace,
}) => {
  const intl = useIntl();
  const [isOpen, setIsOpen] = useState(false);
  const [focusedItemIndex, setFocusedItemIndex] = useState(null);
  const [visibleCount, setVisibleCount] = useState(VISIBLE_LIMIT);
  const [selectOptions, setSelectOptions] = useState([]);

  // Reset visible count when search query changes
  useEffect(() => {
    setVisibleCount(VISIBLE_LIMIT);
    setFocusedItemIndex(null);
  }, [searchQuery]);

  const prefixOptions = useMemo(
    () =>
      showNoGroupOption && ungroupedWorkspace
        ? [
            {
              itemId: ungroupedWorkspace.id,
              children: ungroupedWorkspace.name,
            },
          ]
        : [],
    [showNoGroupOption, ungroupedWorkspace],
  );

  const groupOptions = useMemo(() => {
    const suppressStaleResults =
      searchQuery &&
      remoteSearchEnabled &&
      (isRemoteSearching || isSearchDebouncing);
    const visibleGroups = suppressStaleResults ? [] : groups;
    const g = visibleGroups.slice(0, visibleCount);
    return g.map(({ id, name, host_count: hostCount }) => ({
      itemId: id, // Use ID for unique selection (fixes duplicate name bug)
      children: (
        <Flex alignItems={{ default: 'alignItemsCenter' }}>
          <FlexItem>{name}</FlexItem>
          <FlexItem>
            <Badge isRead>
              {typeof hostCount === 'number' ? hostCount : '—'}
            </Badge>
          </FlexItem>
        </Flex>
      ),
    }));
  }, [
    groups,
    visibleCount,
    searchQuery,
    remoteSearchEnabled,
    isRemoteSearching,
    isSearchDebouncing,
  ]);

  useEffect(() => {
    let newSelectOptions = [
      ...(searchQuery ? [] : prefixOptions),
      ...groupOptions,
    ];

    setFocusedItemIndex(null);
    setSelectOptions(newSelectOptions);
  }, [
    searchQuery,
    prefixOptions,
    groupOptions,
    setSelectOptions,
    setFocusedItemIndex,
  ]);

  const handleMenuArrowKeys = (key) => {
    let indexToFocus;

    if (isOpen) {
      if (key === 'ArrowUp') {
        // when no index is set or at the first index, focus to the last, otherwise decrement focus index
        if (focusedItemIndex === null || focusedItemIndex === 0) {
          indexToFocus = selectOptions.length - 1;
        } else {
          indexToFocus = focusedItemIndex - 1;
        }
      }

      if (key === 'ArrowDown') {
        // when no index is set or at the last index, focus to the first, otherwise increment focus index
        if (
          focusedItemIndex === null ||
          focusedItemIndex === selectOptions.length - 1
        ) {
          indexToFocus = 0;
        } else {
          indexToFocus = focusedItemIndex + 1;
        }
      }

      setFocusedItemIndex(indexToFocus);
    }
  };

  const onInputKeyDown = (event) => {
    const enabledMenuItems = selectOptions.filter(
      (menuItem) => !menuItem.isDisabled,
    );
    const [firstMenuItem] = enabledMenuItems;
    const focusedItem = focusedItemIndex
      ? enabledMenuItems[focusedItemIndex]
      : firstMenuItem;

    switch (event.key) {
      // select the first available option
      case 'Enter':
        if (!isOpen) {
          setIsOpen((prevIsOpen) => !prevIsOpen);
          setSearchQuery('');
        } else {
          onSelect(focusedItem.itemId);
        }
        break;
      case 'Tab':
      case 'Escape':
        setIsOpen(false);
        setSearchQuery('');
        break;
      case 'ArrowUp':
      case 'ArrowDown':
        handleMenuArrowKeys(event.key);
        break;
      default:
        if (!isOpen) setIsOpen(true);
    }
  };

  const onToggleClick = () => {
    setIsOpen(!isOpen);
    setSearchQuery('');
  };

  const onTextInputChange = (_event, value) => {
    setSearchQuery(value);
  };

  const onSelect = (itemId) => {
    if (itemId === '__load_more__') {
      return;
    }

    const workspace =
      ungroupedWorkspace?.id === itemId
        ? ungroupedWorkspace
        : groups.find((g) => g.id === itemId);

    // Toggle selection: if already selected (by ID), remove it; otherwise add it
    const isSelected = selectedGroupNames.some((g) => g.id === itemId);
    const newSelection = isSelected
      ? selectedGroupNames.filter((g) => g.id !== itemId)
      : [
          ...selectedGroupNames,
          workspace
            ? {
                id: workspace.id,
                name: workspace.name,
                ...(workspace.ungrouped ? { ungrouped: true } : {}),
              }
            : { id: itemId, name: itemId },
        ];

    setSelectedGroupNames(newSelection);
  };

  const onViewMoreClick = () => {
    setVisibleCount((c) => c + VISIBLE_LIMIT);
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const toggle = (toggleRef) => (
    <MenuToggle
      variant="typeahead"
      onClick={onToggleClick}
      innerRef={toggleRef}
      isExpanded={isOpen}
      style={{ minWidth: '261px' }} // align width with the tags filter width
    >
      <TextInputGroup isPlain>
        <TextInputGroupMain
          value={searchQuery}
          onClick={onToggleClick}
          onChange={onTextInputChange}
          onKeyDown={onInputKeyDown}
          id="multi-typeahead-select-input"
          autoComplete="off"
          placeholder={intl.formatMessage(sharedMessages.workspacePlaceholder)}
        />
      </TextInputGroup>
    </MenuToggle>
  );

  const shouldShowViewMore = groupOptions.length > visibleCount || hasNextPage;

  return (
    <div data-ouia-component-id="FilterByGroup">
      <Select
        id="groups-filter-select"
        ouiaId="Filter by group"
        isOpen={isOpen}
        selected={selectedGroupNames.map((g) => g.id)}
        onSelect={(event, selection) => onSelect(selection)}
        onOpenChange={() => {
          setIsOpen(false);
          setSearchQuery('');
        }}
        toggle={toggle}
        isScrollable
      >
        <SelectList isAriaMultiselectable>
          {selectOptions.length === 0 && !isLoading ? (
            <SelectOption key="none">
              {intl.formatMessage(
                searchQuery
                  ? sharedMessages.workspaceNoMatches
                  : sharedMessages.workspacesUnavailable,
              )}
            </SelectOption>
          ) : (
            selectOptions.map((option, index) => (
              <div key={option.itemId || option.children}>
                <SelectOption
                  isSelected={selectedGroupNames.some(
                    (g) => g.id === option.itemId,
                  )}
                  key={option.itemId || option.children}
                  isFocused={focusedItemIndex === index}
                  className={option.className}
                  data-ouia-component-id="FilterByGroupOption"
                  hasCheckbox
                  {...option}
                />
                {showNoGroupOption &&
                  !searchQuery &&
                  option.itemId === ungroupedWorkspace?.id && <Divider />}
              </div>
            ))
          )}
          {
            // Show spinner when loading more, "View more" when there is more to load
            (isFetchingNextPage || isLoading || shouldShowViewMore) && (
              <SelectOption
                itemId="__load_more__"
                onClick={onViewMoreClick}
                isLoadButton={!isFetchingNextPage && !isLoading}
                isLoading={isFetchingNextPage || isLoading}
              >
                {isFetchingNextPage || isLoading ? (
                  <Spinner size="lg" />
                ) : (
                  intl.formatMessage(sharedMessages.viewMore)
                )}
              </SelectOption>
            )
          }
        </SelectList>
      </Select>
    </div>
  );
};

SearchableGroupFilter.propTypes = {
  searchQuery: PropTypes.string.isRequired,
  setSearchQuery: PropTypes.func.isRequired,
  isLoading: PropTypes.bool.isRequired,
  isRemoteSearching: PropTypes.bool,
  isSearchDebouncing: PropTypes.bool,
  remoteSearchEnabled: PropTypes.bool,
  isFetchingNextPage: PropTypes.bool.isRequired,
  hasNextPage: PropTypes.bool.isRequired,
  fetchNextPage: PropTypes.func.isRequired,
  groups: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      host_count: PropTypes.number,
    }),
  ).isRequired,
  selectedGroupNames: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
    }),
  ).isRequired,
  setSelectedGroupNames: PropTypes.func.isRequired,
  showNoGroupOption: PropTypes.bool,
  ungroupedWorkspace: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    ungrouped: PropTypes.bool,
  }),
};

export default SearchableGroupFilter;

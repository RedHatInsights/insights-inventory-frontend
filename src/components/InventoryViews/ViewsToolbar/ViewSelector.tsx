import { useIntl } from 'react-intl';
import { savedViewMessages } from '../messages';
import React, { Ref, useState, useMemo } from 'react';
import {
  Divider,
  Label,
  MenuToggleElement,
  Select,
  SelectList,
  SelectOption,
  Spinner,
} from '@patternfly/react-core';
import {
  ALL_SYSTEMS_VIEW_NAME,
  type ViewOut,
} from '../../../api/inventoryViewsApi';
import { DEFAULT_PAGE_SIZE } from '../hooks/useViewsQuery';
import { TypeaheadMenuToggle } from '../../SystemsView/filters/TypeaheadMenuToggle';
import { useDebouncedValue } from '../../../Utilities/hooks/useDebouncedValue';
import { DEBOUNCE_TIMEOUT_MS } from '../../../constants';

export interface ViewSelectorProps {
  views: ViewOut[];
  activeViewId: string;
  defaultViewId?: string;
  onSelectView: (viewId: string) => void;
  onFetchNextPage?: () => Promise<unknown>;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
}

const PAGE_SIZE = DEFAULT_PAGE_SIZE;
const LOADER_ID = '__view-selector-show-more__';
const isSeededAllSystemsView = (view: ViewOut) =>
  view.is_system_view && view.name === ALL_SYSTEMS_VIEW_NAME;

const ViewOptionContent = ({
  name,
  isDefault,
}: {
  name: string;
  isDefault: boolean;
}) => {
  const intl = useIntl();
  return (
    <span style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
      {name}
      {isDefault && (
        <Label isCompact color="grey" style={{ marginInlineStart: 'auto' }}>
          {intl.formatMessage(savedViewMessages.defaultBadge)}
        </Label>
      )}
    </span>
  );
};

const ViewSelector = ({
  views,
  activeViewId,
  defaultViewId,
  onSelectView,
  onFetchNextPage,
  hasNextPage,
  isFetchingNextPage,
}: ViewSelectorProps) => {
  const intl = useIntl();
  const [isOpen, setIsOpen] = useState(false);
  const [visibleSize, setVisibleSize] = useState(PAGE_SIZE);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, DEBOUNCE_TIMEOUT_MS);

  const activeView = views.find((v) => v.id === activeViewId);
  const allSystemsLabel = intl.formatMessage(savedViewMessages.allSystems);
  const toggleLabel =
    !activeView || isSeededAllSystemsView(activeView)
      ? allSystemsLabel
      : activeView.name;

  // Group and filter views based on search
  const { allSystemsView, userViews, systemViews } = useMemo(() => {
    const searchLower = debouncedSearch.toLowerCase();

    return views.reduce<{
      allSystemsView: ViewOut | undefined;
      userViews: ViewOut[];
      systemViews: ViewOut[];
    }>(
      (acc, view) => {
        // Identify "All systems" view by name before filtering
        const isAllSystemsView = isSeededAllSystemsView(view);

        // Filter by search term
        const matchesSearch =
          !searchLower || view.name.toLowerCase().includes(searchLower);

        if (!matchesSearch) {
          return acc;
        }

        if (isAllSystemsView) {
          // Hide "All systems" view when filtering, similar to "Ungrouped Hosts" in WorkspaceFilter
          if (!debouncedSearch) {
            acc.allSystemsView = view;
          }
        } else if (view.is_system_view) {
          acc.systemViews.push(view);
        } else {
          acc.userViews.push(view);
        }
        return acc;
      },
      { allSystemsView: undefined, userViews: [], systemViews: [] },
    );
  }, [views, debouncedSearch]);

  const onToggleClick = () => {
    if (!isOpen) {
      setIsOpen(true);
    } else {
      setIsOpen(false);
      setSearch('');
    }
  };

  const onSelect = (_event: unknown, value: string | undefined) => {
    if (!value || value === LOADER_ID) return;
    onSelectView(value);
    setIsOpen(false);
    setSearch('');
  };

  const visibleUserViews = userViews.slice(0, visibleSize);
  const canShowMore =
    userViews.length > visibleSize || !!(hasNextPage && onFetchNextPage);

  const onShowMoreClick = async (event: React.MouseEvent) => {
    event.stopPropagation();
    const nextVisibleSize = visibleSize + PAGE_SIZE;
    if (nextVisibleSize > userViews.length && hasNextPage && onFetchNextPage) {
      await onFetchNextPage();
    }
    setVisibleSize(nextVisibleSize);
  };

  const toggle = (toggleRef: Ref<MenuToggleElement>) => (
    <TypeaheadMenuToggle
      toggleRef={toggleRef}
      isExpanded={isOpen}
      onToggleClick={onToggleClick}
      searchValue={isOpen ? search : toggleLabel}
      onSearchChange={setSearch}
      placeholder={isOpen ? intl.formatMessage(savedViewMessages.search) : ''}
      inputAriaLabel={intl.formatMessage(savedViewMessages.view)}
      inputId="view-selector-typeahead-input"
      data-testid="manage-view-select-view"
    />
  );

  return (
    <Select
      isOpen={isOpen}
      selected={activeViewId}
      onSelect={onSelect}
      onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) {
          setVisibleSize(PAGE_SIZE);
          setSearch('');
        }
      }}
      toggle={toggle}
      data-testid="manage-view-select-view-dropdown"
      shouldFocusToggleOnSelect
      isScrollable
    >
      <SelectList>
        {!allSystemsView &&
          userViews.length === 0 &&
          systemViews.length === 0 &&
          debouncedSearch && (
            <SelectOption isDisabled>
              {intl.formatMessage(savedViewMessages.noMatches)}
            </SelectOption>
          )}
        {allSystemsView && (
          <SelectOption key={allSystemsView.id} value={allSystemsView.id}>
            <ViewOptionContent
              name={allSystemsLabel}
              isDefault={allSystemsView.id === defaultViewId}
            />
          </SelectOption>
        )}
        {userViews.length > 0 && (
          <>
            {allSystemsView && <Divider />}
            {visibleUserViews.map((view) => (
              <SelectOption key={view.id} value={view.id}>
                <ViewOptionContent
                  name={view.name}
                  isDefault={view.id === defaultViewId}
                />
              </SelectOption>
            ))}
          </>
        )}
        {canShowMore && (
          <SelectOption
            value={LOADER_ID}
            isLoadButton={!isFetchingNextPage}
            isLoading={isFetchingNextPage}
            isDisabled={isFetchingNextPage}
            style={{ overflow: 'visible' }}
            onClick={onShowMoreClick}
          >
            {isFetchingNextPage ? (
              <Spinner
                size="lg"
                aria-label={intl.formatMessage(savedViewMessages.loadingMore)}
              />
            ) : (
              intl.formatMessage(savedViewMessages.showMore)
            )}
          </SelectOption>
        )}
        {systemViews.length > 0 && (
          <>
            {(allSystemsView || userViews.length > 0) && <Divider />}
            {systemViews.map((view) => (
              <SelectOption
                key={view.id}
                value={view.id}
                description={
                  <Label isCompact color="blue">
                    {intl.formatMessage(savedViewMessages.systemBadge)}
                  </Label>
                }
              >
                <ViewOptionContent
                  name={view.name}
                  isDefault={view.id === defaultViewId}
                />
              </SelectOption>
            ))}
          </>
        )}
      </SelectList>
    </Select>
  );
};

export default ViewSelector;

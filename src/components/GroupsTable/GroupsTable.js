import {
  Pagination,
  PaginationVariant,
  SearchInput,
} from '@patternfly/react-core';
import { TableVariant, cellWidth, sortable } from '@patternfly/react-table';
import {
  Table,
  TableBody,
  TableHeader,
} from '@patternfly/react-table/deprecated';
import DateFormat from '@redhat-cloud-services/frontend-components/DateFormat';
import ErrorState from '@redhat-cloud-services/frontend-components/ErrorState';
import PrimaryToolbar from '@redhat-cloud-services/frontend-components/PrimaryToolbar';
import debounce from 'lodash/debounce';
import difference from 'lodash/difference';
import flatten from 'lodash/flatten';
import map from 'lodash/map';
import union from 'lodash/union';
import upperCase from 'lodash/upperCase';
import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  GENERAL_GROUPS_WRITE_PERMISSION,
  REQUIRED_PERMISSIONS_TO_MODIFY_GROUP,
  TABLE_DEFAULT_PAGINATION,
} from '../../constants';
import { fetchGroups } from '../../store/inventory-actions';
import useFetchBatched from '../../Utilities/hooks/useFetchBatched';
import DeleteGroupModal from '../InventoryGroups/Modals/DeleteGroupModal';
import RenameGroupModal from '../InventoryGroups/Modals/RenameGroupModal';
import { getGroups } from '../InventoryGroups/utils/api';
import { generateLoadingRows } from '../InventoryTable/helpers';
import NoEntitiesFound from '../InventoryTable/NoEntitiesFound';
import {
  readURLSearchParams,
  updateURLSearchParams,
} from '../../Utilities/URLSearchParams';
import { useLocation } from 'react-router-dom';
import isNil from 'lodash/isNil';
import {
  ActionButton,
  ActionDropdownItem,
} from '../InventoryTable/ActionWithRBAC';
import PropTypes from 'prop-types';
import { useGroupsTableWorkspaceActionPermissions } from './useGroupsTableWorkspaceActionPermissions';
import { workspaceMessages } from '../InventoryGroups/messages';

const GROUPS_TABLE_INITIAL_STATE = {
  perPage: TABLE_DEFAULT_PAGINATION,
  page: 1,
  groupType: 'all',
};

const GROUPS_TABLE_COLUMNS = [
  {
    message: workspaceMessages.name,
    transforms: [sortable, cellWidth(40)],
  },
  {
    message: workspaceMessages.totalSystems,
    transforms: [sortable, cellWidth(20)],
  },
  {
    message: workspaceMessages.lastModified,
    transforms: [sortable, cellWidth(20)],
  },
];

const GROUPS_TABLE_COLUMNS_TO_URL = {
  0: '', // reserved for selection boxes
  1: 'name',
  2: 'host_count',
  3: 'updated',
};

const REQUEST_DEBOUNCE_TIMEOUT = 500;

const groupsTableFiltersConfig = {
  groupType: {
    paramName: 'group_type',
  },
  name: {
    paramName: 'name',
  },
  perPage: {
    paramName: 'per_page',
    transformFromParam: (value) => parseInt(value),
  },
  page: {
    paramName: 'page',
    transformFromParam: (value) => parseInt(value),
  },
  sortIndex: {
    paramName: 'order_by',
    transformToParam: (value) => GROUPS_TABLE_COLUMNS_TO_URL[value],
    transformFromParam: (value) =>
      parseInt(
        Object.entries(GROUPS_TABLE_COLUMNS_TO_URL).find(
          ([, name]) => name === value,
        )?.[0],
      ),
  },
  sortDirection: {
    paramName: 'order_how',
  },
};

const GroupsTable = ({ onCreateGroupClick }) => {
  const intl = useIntl();
  const paginationTitles = {
    items: '',
    itemsPerPage: intl.formatMessage(workspaceMessages.paginationItemsPerPage),
    ofWord: intl.formatMessage(workspaceMessages.paginationOf),
    optionsToggleAriaLabel: intl.formatMessage(
      workspaceMessages.paginationItemsPerPage,
    ),
    perPageSuffix: intl.formatMessage(
      workspaceMessages.paginationPerPageSuffix,
    ),
    toFirstPageAriaLabel: intl.formatMessage(
      workspaceMessages.paginationFirstPageAriaLabel,
    ),
    toLastPageAriaLabel: intl.formatMessage(
      workspaceMessages.paginationLastPageAriaLabel,
    ),
    toNextPageAriaLabel: intl.formatMessage(
      workspaceMessages.paginationNextPageAriaLabel,
    ),
    toPreviousPageAriaLabel: intl.formatMessage(
      workspaceMessages.paginationPreviousPageAriaLabel,
    ),
    currPageAriaLabel: intl.formatMessage(
      workspaceMessages.paginationCurrentPageAriaLabel,
    ),
    paginationAriaLabel: intl.formatMessage(
      workspaceMessages.paginationAriaLabel,
    ),
  };
  const dispatch = useDispatch();
  const { rejected, uninitialized, loading, fulfilled, data } = useSelector(
    (state) => state.groups,
  );
  const [rowsGenerated, setRowsGenerated] = useState(false);
  const location = useLocation();
  const [filters, setFilters] = useState({
    ...GROUPS_TABLE_INITIAL_STATE,
    ...readURLSearchParams(location.search, groupsTableFiltersConfig),
  });
  const [rows, setRows] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(undefined); // for per-row actions
  const [renameModalOpen, setRenameModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const columns = useMemo(
    () =>
      GROUPS_TABLE_COLUMNS.map(({ message, ...column }) => ({
        ...column,
        title: intl.formatMessage(message),
      })),
    [intl],
  );
  const groups = useMemo(() => data?.results || [], [data]);
  const { fetchBatched } = useFetchBatched();
  const loadingState = uninitialized || loading;
  const {
    getRowWorkspaceMenuItemProps,
    bulkDeleteMenuItemProps,
    createWorkspaceButtonProps,
  } = useGroupsTableWorkspaceActionPermissions({ groups, selectedIds });

  const fetchData = useCallback(
    debounce((filters) => {
      const { perPage, page, sortIndex, sortDirection, ...search } = filters;
      if (sortIndex !== undefined && sortDirection !== undefined) {
        const order_by = GROUPS_TABLE_COLUMNS_TO_URL[sortIndex];
        const order_how = upperCase(sortDirection);
        return dispatch(
          fetchGroups(
            { ...search, order_by, order_how },
            { page, per_page: perPage },
          ),
        );
      }
      return dispatch(fetchGroups(search, { page, per_page: perPage }));
    }, REQUEST_DEBOUNCE_TIMEOUT),
    [], // dispatch is stable
  );
  useEffect(() => {
    updateURLSearchParams(filters, groupsTableFiltersConfig);
    fetchData(filters);
  }, [filters]);

  useEffect(() => {
    // update visible rows once new data obtained
    const newRows = groups.map((group, index) => ({
      cells: [
        <span key={index}>
          <Link to={group.id}>{group.name || group.id}</Link>
        </span>,
        <span key={index}>
          {isNil(group.host_count)
            ? intl.formatMessage(workspaceMessages.notAvailable)
            : group.host_count.toString()}
        </span>,
        <span key={index}>
          {isNil(group.updated) ? (
            intl.formatMessage(workspaceMessages.notAvailable)
          ) : (
            <DateFormat date={group.updated} />
          )}
        </span>,
      ],
      groupId: group.id,
      groupName: group.name,
      ungrouped: group.ungrouped,
      selected: selectedIds.includes(group.id),
    }));
    setRows(newRows);
    setRowsGenerated(!uninitialized && !loading); // set to true only after the API call is complete

    if (selectedIds.length === 1) {
      setSelectedGroup({
        id: selectedIds[0],
        name: groups.find(({ id }) => id === selectedIds[0])?.name,
      });
    } else {
      setSelectedGroup(undefined);
    }
  }, [groups, intl, loading, selectedIds, uninitialized]);

  // TODO: convert initial URL params to filters

  const onSort = (event, index, direction) => {
    setFilters({ ...filters, sortIndex: index, sortDirection: direction });
  };

  const filterConfigItems = useMemo(
    () => [
      {
        type: 'custom',
        label: intl.formatMessage(workspaceMessages.name),
        filterValues: {
          children: (
            <SearchInput
              data-ouia-component-type="PF6/TextInput"
              data-ouia-component-id="name-filter"
              placeholder={intl.formatMessage(workspaceMessages.filterByName)}
              value={filters.name || ''}
              onChange={(event, value) => {
                const { name, ...fs } = filters;
                return setFilters({
                  ...fs,
                  ...(value.length > 0 ? { name: value } : {}),
                });
              }}
              onClear={() => {
                const { name, ...fs } = filters;
                return setFilters(fs);
              }}
              isDisabled={rejected}
            />
          ),
        },
      },
    ],
    [filters.name, rejected, intl],
  );

  const onResetFilters = () => setFilters(GROUPS_TABLE_INITIAL_STATE);

  const activeFiltersConfig = {
    showDeleteButton: !!filters.name,
    deleteTitle: intl.formatMessage(workspaceMessages.resetFilters),
    filters: filters.name
      ? [
          {
            category: intl.formatMessage(workspaceMessages.name),
            chips: [{ name: filters.name, value: filters.name }],
          },
        ]
      : [],
    // always reset to initial filters since there is only one filter currently
    onDelete: onResetFilters,
  };

  const onSetPage = (event, page) => setFilters({ ...filters, page });

  const onPerPageSelect = (event, perPage) =>
    setFilters({ ...filters, perPage, page: 1 }); // will also reset the page to first

  const tableRows = useMemo(() => {
    if (uninitialized || loading || !rowsGenerated) {
      return generateLoadingRows(columns.length, filters.perPage);
    }

    if (fulfilled) {
      if (rows.length === 0) {
        return [
          {
            fullWidth: true,
            cells: [
              {
                title: (
                  <NoEntitiesFound
                    entities="workspaces"
                    onClearAll={onResetFilters}
                  />
                ),
                props: {
                  colSpan: columns.length + 1,
                },
              },
            ],
          },
        ];
      } else {
        return rows; // the happy path
      }
    }

    return [
      {
        fullWidth: true,
        cells: [
          {
            title: <ErrorState />, // TODO: don't render the primary button (requires change in FF)
            props: {
              colSpan: columns.length + 1,
            },
          },
        ],
      },
    ];
  }, [uninitialized, loading, rejected, rows, filters.perPage, columns]);

  // TODO: use ouiaSafe to indicate the loading state for e2e tests

  const onSelect = (event, isSelected, rowId, rowData) => {
    const { groupId } = rowData;
    if (isSelected) {
      setSelectedIds(union(selectedIds, [groupId]));
    } else {
      setSelectedIds(difference(selectedIds, [groupId]));
    }
  };

  const fetchAllGroupIds = useCallback((filters, total) => {
    const { sortIndex, sortDirection, perPage, page, ...search } = filters;
    // exclude sort parameters

    return fetchBatched(getGroups, total, search);
  }, []);

  const selectAllIds = async () => {
    const results = await fetchAllGroupIds(filters, data?.total);
    const ids = map(flatten(map(results, 'results')), 'id');
    setSelectedIds(ids);
  };

  const allSelected = selectedIds.length === data?.total;
  const noneSelected = selectedIds.length === 0;
  const displayedIds = map(rows, 'groupId');
  const pageSelected = difference(displayedIds, selectedIds).length === 0;

  const buildWorkspaceAction = (kind, label, openModal) => (rowData) => {
    const access = getRowWorkspaceMenuItemProps(rowData, kind);

    return {
      title: (
        <ActionDropdownItem
          requiredPermissions={REQUIRED_PERMISSIONS_TO_MODIFY_GROUP(
            rowData?.groupId,
          )}
          {...access}
          onClick={() => {
            setSelectedGroup({
              id: rowData?.groupId,
              name: rowData?.groupName,
            });
            openModal(true);
          }}
        >
          {label}
        </ActionDropdownItem>
      ),
    };
  };

  const renameWorkspaceAction = buildWorkspaceAction(
    'rename',
    intl.formatMessage(workspaceMessages.renameAction),
    setRenameModalOpen,
  );

  const deleteWorkspaceAction = buildWorkspaceAction(
    'delete',
    intl.formatMessage(workspaceMessages.deleteAction),
    setDeleteModalOpen,
  );

  const containsUngrouped = (selectedIds) => {
    for (const id of selectedIds) {
      const ungrouped = groups.find((group) => group.id === id)?.ungrouped;
      if (ungrouped) {
        return true;
      }
    }
    return false;
  };

  const groupsActionsResolver = (rowData) => [
    renameWorkspaceAction(rowData),
    deleteWorkspaceAction(rowData),
  ];

  return (
    <div id="groups-table">
      {renameModalOpen && (
        <RenameGroupModal
          isModalOpen={renameModalOpen}
          setIsModalOpen={(value) => {
            if (value === false) {
              setSelectedGroup(undefined);
            }

            setRenameModalOpen(value);
          }}
          reloadData={() => fetchData(filters)}
          modalState={selectedGroup}
        />
      )}
      {deleteModalOpen && (
        <DeleteGroupModal
          isModalOpen={deleteModalOpen}
          setIsModalOpen={(value) => {
            if (value === false) {
              setSelectedGroup(undefined);
            }

            setDeleteModalOpen(value);
          }}
          reloadData={() => {
            fetchData(filters);
            setSelectedIds([]);
          }}
          groupIds={
            selectedGroup !== undefined ? [selectedGroup.id] : selectedIds
          }
        />
      )}
      <PrimaryToolbar
        pagination={{
          itemCount: data?.total || 0,
          page: filters.page,
          perPage: filters.perPage,
          onSetPage,
          onPerPageSelect,
          isCompact: true,
          ouiaId: 'pager',
          titles: paginationTitles,
          isDisabled: rejected,
        }}
        filterConfig={{ items: filterConfigItems }}
        activeFiltersConfig={activeFiltersConfig}
        bulkSelect={{
          items: [
            {
              title: intl.formatMessage(workspaceMessages.bulkSelectNone),
              onClick: () => setSelectedIds([]),
              props: { isDisabled: noneSelected },
            },
            {
              title: intl.formatMessage(
                pageSelected
                  ? workspaceMessages.bulkDeselectPage
                  : workspaceMessages.bulkSelectPage,
                { count: data?.count || 0 },
              ),
              onClick: () => {
                if (pageSelected) {
                  // exclude groups on the page from the selected ids
                  const newRows = difference(selectedIds, displayedIds);
                  setSelectedIds(newRows);
                } else {
                  setSelectedIds(union(selectedIds, displayedIds));
                }
              },
            },
            {
              title: intl.formatMessage(
                allSelected
                  ? workspaceMessages.bulkDeselectAll
                  : workspaceMessages.bulkSelectAll,
                { count: data?.total || 0 },
              ),
              onClick: async () => {
                if (allSelected) {
                  setSelectedIds([]);
                } else {
                  await selectAllIds();
                }
              },
            },
          ],
          checked: selectedIds.length > 0, // TODO: support partial selection (dash sign) in FEC BulkSelect
          onSelect: async (checked) => {
            if (checked) {
              await selectAllIds();
            } else {
              setSelectedIds([]);
            }
          },
          ouiaId: 'groups-selector',
          count: selectedIds.length,
          toggleProps: {
            'data-ouia-component-id': 'bulk-select-toggle-button',
          },
        }}
        actionsConfig={{
          actions: [
            <ActionButton
              key="create-group-btn"
              requiredPermissions={[GENERAL_GROUPS_WRITE_PERMISSION]}
              {...createWorkspaceButtonProps}
              onClick={onCreateGroupClick}
              ouiaId="CreateGroupButton"
            >
              {intl.formatMessage(workspaceMessages.createButton)}
            </ActionButton>,
            {
              label: (
                <ActionDropdownItem
                  requiredPermissions={selectedIds.flatMap((id) =>
                    REQUIRED_PERMISSIONS_TO_MODIFY_GROUP(id),
                  )}
                  noAccessTooltip={bulkDeleteMenuItemProps.noAccessTooltip}
                  override={bulkDeleteMenuItemProps.override}
                  onClick={() => setDeleteModalOpen(true)}
                  isAriaDisabled={
                    selectedIds.length === 0 ||
                    containsUngrouped(selectedIds) ||
                    bulkDeleteMenuItemProps.isKesselGateBusy
                  }
                  checkAll
                >
                  {intl.formatMessage(
                    selectedIds.length > 1
                      ? workspaceMessages.deleteActions
                      : workspaceMessages.deleteAction,
                  )}
                </ActionDropdownItem>
              ),
            },
          ],
        }}
      />
      <Table
        aria-label={intl.formatMessage(workspaceMessages.tableAriaLabel)}
        ouiaId="groups-table"
        ouiaSafe={!loadingState}
        variant={TableVariant.compact}
        cells={columns}
        rows={tableRows}
        sortBy={{
          index: filters.sortIndex,
          direction: filters.sortDirection,
        }}
        onSort={onSort}
        isStickyHeader
        onSelect={onSelect}
        actionResolver={groupsActionsResolver}
        canSelectAll={false}
      >
        <TableHeader />
        <TableBody />
      </Table>
      <Pagination
        itemCount={data?.total || 0}
        page={filters.page}
        perPage={filters.perPage}
        onSetPage={onSetPage}
        onPerPageSelect={onPerPageSelect}
        variant={PaginationVariant.bottom}
        widgetId={`pagination-options-menu-bottom`}
        ouiaId="pager"
        isDisabled={rejected}
        titles={paginationTitles}
      />
    </div>
  );
};

GroupsTable.propTypes = {
  onCreateGroupClick: PropTypes.func,
};

export default memo(GroupsTable);

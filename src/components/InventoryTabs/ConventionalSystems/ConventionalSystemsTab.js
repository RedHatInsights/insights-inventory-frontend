import { FormattedMessage, useIntl } from 'react-intl';
import { sharedMessages } from '../../../i18n/sharedMessages';
import React, {
  Fragment,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import PropTypes from 'prop-types';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';
import * as actions from '../../../store/actions';
import { useAddNotification } from '@redhat-cloud-services/frontend-components-notifications/hooks';
import DeleteModal from '../../../Utilities/DeleteModal';
import TextInputModal from '../../GeneralInfo/TextInputModal';
import { generateFilter } from '../../../Utilities/constants';
import { InventoryTable as InventoryTableCmp } from '../../InventoryTable';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';
import AddSelectedHostsToGroupModal from '../../InventoryGroups/Modals/AddSelectedHostsToGroupModal';
import { useBulkSelectConfig } from '../../../Utilities/hooks/useBulkSelectConfig';
import RemoveHostsFromGroupModal from '../../InventoryGroups/Modals/RemoveHostsFromGroupModal';
import {
  GENERAL_GROUPS_WRITE_PERMISSION,
  NO_MODIFY_WORKSPACES_TOOLTIP_MESSAGE,
  NO_MODIFY_HOSTS_TOOLTIP_MESSAGE,
  GENERAL_HOSTS_WRITE_PERMISSIONS,
} from '../../../constants';
import {
  ActionButton,
  ActionDropdownItem,
} from '../../InventoryTable/ActionWithRBAC';
import useTableActions from './useTableActions';
import useOnRefresh from '../../filters/useOnRefresh';
import useFeatureFlag from '../../../Utilities/useFeatureFlag';
import { useKesselMigrationFeatureFlag } from '../../../Utilities/hooks/useKesselMigrationFeatureFlag';
import { AccountStatContext } from '../../../Contexts';
import { INVENTORY_COLUMNS } from '../../../store/constants';
import { DEFAULT_COLUMNS } from '../../../store/entities';
import MoveSystemsToWorkspaceModal from '../../InventoryTable/MoveSystemsToWorkspaceModal';

const BulkDeleteButton = ({ selectedSystems, ...props }) => (
  <ActionButton
    requiredPermissions={[GENERAL_HOSTS_WRITE_PERMISSIONS]}
    noAccessTooltip={NO_MODIFY_HOSTS_TOOLTIP_MESSAGE}
    ignoreResourceDefinitions
    ouiaId="bulk-delete-button"
    {...props}
  >
    <FormattedMessage {...sharedMessages.delete} />
  </ActionButton>
);

BulkDeleteButton.propTypes = {
  selectedSystems: PropTypes.array,
};

// True when all selected hosts are ungrouped (can add to workspace).
const canBulkAddToWorkspace = (selectedSystems) =>
  selectedSystems?.length > 0 &&
  selectedSystems.every((s) => s.groups?.[0]?.ungrouped === true);

// True when all selected hosts are in the same non-ungrouped group (can remove from workspace).
const canBulkRemoveFromWorkspace = (selectedSystems) => {
  if (!selectedSystems?.length) return false;
  const firstGroupId = selectedSystems[0].groups?.[0]?.id;
  const firstUngrouped = selectedSystems[0].groups?.[0]?.ungrouped === true;
  if (firstUngrouped) return false; // all must be in a real group
  return selectedSystems.every(
    (s) => s.groups?.[0]?.id === firstGroupId && !s.groups[0].ungrouped,
  );
};

const buildKesselActions = ({
  selectedSystems,
  hasSelection,
  setCurrentSystem,
  setAddHostGroupModalOpen,
  handleModalToggle,
}) => [
  <ActionButton
    key="bulk-move"
    requiredPermissions={[GENERAL_GROUPS_WRITE_PERMISSION]}
    noAccessTooltip={NO_MODIFY_WORKSPACES_TOOLTIP_MESSAGE}
    onClick={() => {
      setCurrentSystem(selectedSystems);
      setAddHostGroupModalOpen(true);
    }}
    variant="primary"
    isAriaDisabled={!hasSelection}
    ouiaId="bulk-move-button"
  >
    <FormattedMessage {...sharedMessages.move} />
  </ActionButton>,
  <BulkDeleteButton
    key="bulk-systems-delete"
    selectedSystems={selectedSystems}
    onClick={() => {
      setCurrentSystem(selectedSystems);
      handleModalToggle(true);
    }}
    variant="secondary"
    isAriaDisabled={!hasSelection}
  />,
];

const buildLegacyActions = ({
  selectedSystems,
  hasSelection,
  setCurrentSystem,
  setAddHostGroupModalOpen,
  setRemoveHostsFromGroupModalOpen,
  handleModalToggle,
}) => [
  <BulkDeleteButton
    key="bulk-systems-delete"
    selectedSystems={selectedSystems}
    onClick={() => {
      setCurrentSystem(selectedSystems);
      handleModalToggle(true);
    }}
    variant="secondary"
    isAriaDisabled={!hasSelection}
  />,
  {
    label: (
      <ActionDropdownItem
        key="bulk-add-to-group"
        requiredPermissions={[GENERAL_GROUPS_WRITE_PERMISSION]}
        isAriaDisabled={!canBulkAddToWorkspace(selectedSystems)}
        noAccessTooltip={NO_MODIFY_WORKSPACES_TOOLTIP_MESSAGE}
        onClick={() => {
          setCurrentSystem(selectedSystems);
          setAddHostGroupModalOpen(true);
        }}
        ignoreResourceDefinitions
      >
        <FormattedMessage {...sharedMessages.addToWorkspace} />
      </ActionDropdownItem>
    ),
  },
  {
    label: (
      <ActionDropdownItem
        key="bulk-remove-from-group"
        requiredPermissions={[GENERAL_GROUPS_WRITE_PERMISSION]}
        isAriaDisabled={!canBulkRemoveFromWorkspace(selectedSystems)}
        noAccessTooltip={NO_MODIFY_WORKSPACES_TOOLTIP_MESSAGE}
        onClick={() => {
          setCurrentSystem(selectedSystems);
          setRemoveHostsFromGroupModalOpen(true);
        }}
        ignoreResourceDefinitions
      >
        <FormattedMessage {...sharedMessages.removeFromWorkspace} />
      </ActionDropdownItem>
    ),
  },
];

const ConventionalSystemsTab = ({
  status,
  source,
  filterbyName,
  tagsFilter,
  operatingSystem,
  updateMethodFilter,
  lastSeenFilter,
  page,
  perPage,
  initialLoading,
  hasAccess,
  hostGroupFilter,
  systemTypeFilter,
  workloadFilter,
  sortBy,
}) => {
  const intl = useIntl();
  const addNotification = useAddNotification();
  const chrome = useChrome();
  const inventory = useRef(null);
  const [isModalOpen, handleModalToggle] = useState(false);
  const [currentSystem, setCurrentSystem] = useState({});
  const [filters, onSetfilters] = useState(
    generateFilter(
      status,
      source,
      tagsFilter,
      filterbyName,
      operatingSystem,
      updateMethodFilter,
      hostGroupFilter,
      lastSeenFilter,
      systemTypeFilter,
      workloadFilter,
    ),
  );
  const [editOpen, onEditOpen] = useState(false);
  const [addHostGroupModalOpen, setAddHostGroupModalOpen] = useState(false);
  const [removeHostsFromGroupModalOpen, setRemoveHostsFromGroupModalOpen] =
    useState(false);
  const rows = useSelector(({ entities }) => entities?.rows, shallowEqual);
  const loaded = useSelector(({ entities }) => entities?.loaded);
  const selected = useSelector(({ entities }) => entities?.selected);
  const total = useSelector(({ entities }) => entities?.total);
  const dispatch = useDispatch();
  const bulkSelectConfig = useBulkSelectConfig(selected, total, rows, loaded);
  const isExportEnabled = useFeatureFlag('hbi.export-data');
  const isKesselEnabled = useKesselMigrationFeatureFlag();

  const onRefresh = useOnRefresh((options) => {
    onSetfilters(options?.filters);
  });

  /* eslint-disable react-hooks/exhaustive-deps */
  useEffect(() => {
    chrome.updateDocumentTitle('Systems - Inventory');
    chrome.appAction('system-list');
    chrome.appObjectId();
    dispatch(actions.clearNotifications());

    if (sortBy && sortBy?.key != null) {
      dispatch(actions.setSort(sortBy.key, sortBy.direction));
    }

    if (perPage || page) {
      dispatch(
        actions.setPagination(
          Array.isArray(page) ? page[0] : page,
          Array.isArray(perPage) ? perPage[0] : perPage,
        ),
      );
    }

    return () => {
      dispatch(actions.clearEntitiesAction());
    };
  }, []);
  /* eslint-enable react-hooks/exhaustive-deps */

  const calculateSelected = () => (selected ? selected.size : 0);

  const tableActions = useTableActions(
    setCurrentSystem,
    onEditOpen,
    handleModalToggle,
    setRemoveHostsFromGroupModalOpen,
    setAddHostGroupModalOpen,
    isKesselEnabled,
  );

  const { hasBootcImages } = useContext(AccountStatContext);

  const isLastCheckInEnabled = useFeatureFlag(
    'hbi.create_last_check_in_update_per_reporter_staleness',
  );

  const handleEditDisplayName = (value) => {
    try {
      dispatch(
        actions.editDisplayName(
          currentSystem.id,
          value,
          currentSystem.display_name,
        ),
      );

      addNotification({
        variant: 'success',
        title: intl.formatMessage(sharedMessages.displayNameUpdated, {
          name: value,
        }),
        dismissable: true,
      });

      inventory?.current?.onRefreshData({}, false, true);
    } catch (error) {
      addNotification({
        variant: 'danger',
        title: intl.formatMessage(sharedMessages.displayNameFailed),
        description: intl.formatMessage(sharedMessages.requestFailed),
        dismissable: true,
      });

      console.error(error);
    }
    onEditOpen(false);
  };

  const selectedSystems = Array.from(selected?.values?.() || []);
  const hasSelection = selectedSystems.length > 0;
  const toolbarActions = isKesselEnabled
    ? buildKesselActions({
        selectedSystems,
        hasSelection,
        setCurrentSystem,
        setAddHostGroupModalOpen,
        handleModalToggle,
      })
    : buildLegacyActions({
        selectedSystems,
        hasSelection,
        setCurrentSystem,
        setAddHostGroupModalOpen,
        setRemoveHostsFromGroupModalOpen,
        handleModalToggle,
      });

  return (
    <Fragment>
      <InventoryTableCmp
        showSystemTypeFilter={hasBootcImages}
        hasAccess={hasAccess}
        isRbacEnabled
        customFilters={{ filters }}
        sortBy={sortBy}
        isFullView
        showTags
        onRefresh={onRefresh}
        hasCheckbox
        autoRefresh
        ignoreRefresh
        initialLoading={initialLoading}
        ref={inventory}
        disableDefaultColumns={isLastCheckInEnabled}
        showNoGroupOption
        tableProps={{
          actionResolver: tableActions,
          canSelectAll: false,
        }}
        columns={isLastCheckInEnabled ? INVENTORY_COLUMNS : DEFAULT_COLUMNS}
        lastSeenOverride={isLastCheckInEnabled ? 'last_check_in' : null}
        actionsConfig={{
          ...(isKesselEnabled ? { kesselToolbarOrder: true } : {}),
          actions: toolbarActions,
        }}
        bulkSelect={bulkSelectConfig}
        showCentosVersions
        enableExport={isExportEnabled}
      />

      <DeleteModal
        className="sentry-mask data-hj-suppress"
        handleModalToggle={handleModalToggle}
        isModalOpen={isModalOpen}
        currentSystems={currentSystem}
        onConfirm={() => {
          let displayName;
          let removeSystems;
          if (Array.isArray(currentSystem)) {
            removeSystems = currentSystem.map(({ id }) => id);
            displayName =
              currentSystem.length > 1
                ? `${currentSystem.length} systems`
                : currentSystem[0].display_name;
          } else {
            displayName = currentSystem.display_name;
            removeSystems = [currentSystem.id];
          }

          addNotification({
            id: 'remove-initiated',
            variant: 'info',
            title: intl.formatMessage(sharedMessages.deleteInitiated),
            description: `Removal of ${displayName} started.`,
            dismissable: true,
          });
          dispatch(
            actions.deleteEntity(
              removeSystems,
              displayName,
              addNotification,
              intl,
            ),
          );
          handleModalToggle(false);
        }}
      />
      {editOpen && (
        <TextInputModal
          title={intl.formatMessage(sharedMessages.editDisplayName)}
          isOpen={editOpen}
          value={currentSystem.display_name}
          onCancel={() => onEditOpen(false)}
          onSubmit={(value) => handleEditDisplayName(value)}
        />
      )}
      {addHostGroupModalOpen && !isKesselEnabled ? (
        <AddSelectedHostsToGroupModal
          isModalOpen={addHostGroupModalOpen}
          setIsModalOpen={setAddHostGroupModalOpen}
          modalState={currentSystem}
          reloadData={() => {
            if (calculateSelected() > 0) {
              dispatch(actions.selectEntity(-1, false));
            }

            setTimeout(
              () => inventory.current.onRefreshData(filters, false, true),
              500,
            );
          }}
        />
      ) : (
        <MoveSystemsToWorkspaceModal
          isModalOpen={addHostGroupModalOpen}
          setIsModalOpen={setAddHostGroupModalOpen}
          modalState={currentSystem}
          reloadData={() => {
            if (calculateSelected() > 0) {
              dispatch(actions.selectEntity(-1, false));
            }

            setTimeout(
              () => inventory.current.onRefreshData(filters, false, true),
              500,
            );
          }}
        />
      )}
      {removeHostsFromGroupModalOpen && (
        <RemoveHostsFromGroupModal
          isModalOpen={removeHostsFromGroupModalOpen}
          setIsModalOpen={setRemoveHostsFromGroupModalOpen}
          modalState={currentSystem}
          reloadData={() => {
            if (calculateSelected() > 0) {
              dispatch(actions.selectEntity(-1, false));
            }

            setTimeout(
              () => inventory.current.onRefreshData(filters, false, true),
              500,
            );
          }}
        />
      )}
    </Fragment>
  );
};

ConventionalSystemsTab.propTypes = {
  status: PropTypes.oneOfType([
    PropTypes.arrayOf(PropTypes.string),
    PropTypes.string,
  ]),
  source: PropTypes.oneOfType([
    PropTypes.arrayOf(PropTypes.string),
    PropTypes.string,
  ]),
  operatingSystem: PropTypes.oneOfType([
    PropTypes.arrayOf(PropTypes.string),
    PropTypes.string,
  ]),
  filterbyName: PropTypes.arrayOf(PropTypes.string),
  tagsFilter: PropTypes.any,
  page: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.number,
    PropTypes.arrayOf(
      PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    ),
  ]),
  perPage: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.number,
    PropTypes.arrayOf(
      PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    ),
  ]),
  sortBy: PropTypes.shape({
    key: PropTypes.string,
    direction: PropTypes.string,
  }),
  initialLoading: PropTypes.bool,
  updateMethodFilter: PropTypes.oneOfType([
    PropTypes.arrayOf(PropTypes.string),
    PropTypes.string,
  ]),
  hasAccess: PropTypes.bool,
  hostGroupFilter: PropTypes.oneOfType([
    PropTypes.arrayOf(PropTypes.string),
    PropTypes.string,
  ]),
  lastSeenFilter: PropTypes.oneOfType([
    PropTypes.arrayOf(PropTypes.string),
    PropTypes.string,
  ]),
  systemTypeFilter: PropTypes.oneOfType([
    PropTypes.arrayOf(PropTypes.string),
    PropTypes.string,
  ]),
  workloadFilter: PropTypes.oneOfType([
    PropTypes.arrayOf(PropTypes.string),
    PropTypes.string,
  ]),
};

ConventionalSystemsTab.defaultProps = {
  initialLoading: true,
};

export default ConventionalSystemsTab;

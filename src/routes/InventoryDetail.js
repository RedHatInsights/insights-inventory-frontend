import React, { useCallback, useEffect, useRef, useState } from 'react';
import { defineMessages, useIntl } from 'react-intl';
import PropTypes from 'prop-types';
import { useDispatch, useSelector, useStore } from 'react-redux';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';
import { Bullseye, Spinner } from '@patternfly/react-core';
import './inventory.scss';
import * as actions from '../store/actions';
import InventoryDetail from '../components/InventoryDetail/InventoryDetail';
import SystemNotFound from '../components/InventoryDetail/SystemNotFound';
import { OverviewTab, DetailsTab } from '../components/SystemDetails';
import { useConditionalRBAC } from '../Utilities/hooks/useConditionalRBAC';
import { useHostDetailsKesselPermissions } from '../Utilities/hooks/useHostDetailsKesselPermissions';
import { useKesselMigrationFeatureFlag } from '../Utilities/hooks/useKesselMigrationFeatureFlag';
import AccessDenied from '../Utilities/AccessDenied';
import { ErrorState } from '@redhat-cloud-services/frontend-components/ErrorState';
import { REQUIRED_PERMISSION_TO_MODIFY_HOST_IN_GROUP } from '../constants';
import ApplicationTab from '../ApplicationTab';
import { useLightspeedFeatureFlag } from '../Utilities/hooks/useLightspeedFeatureFlag';
import { getEntities as defaultGetEntities } from '../api';

const messages = defineMessages({
  overview: {
    id: 'inventory.system-details.tabs.overview',
    defaultMessage: 'Overview',
  },
  details: {
    id: 'inventory.system-details.tabs.details',
    defaultMessage: 'Details',
  },
  content: {
    id: 'inventory.system-details.tabs.content',
    defaultMessage: 'Content',
  },
  advisor: {
    id: 'inventory.system-details.tabs.advisor',
    defaultMessage: 'Advisor',
  },
  vulnerability: {
    id: 'inventory.system-details.tabs.vulnerability',
    defaultMessage: 'Vulnerability',
  },
  compliance: {
    id: 'inventory.system-details.tabs.compliance',
    defaultMessage: 'Compliance',
  },
  loadingSystem: {
    id: 'inventory.system-details.loading-system',
    defaultMessage: 'Loading system',
  },
  loadingPermissions: {
    id: 'inventory.system-details.loading-permissions',
    defaultMessage: 'Loading permissions',
  },
  accessDeniedTitle: {
    id: 'inventory.system-details.access-denied.title',
    defaultMessage: 'You do not have access to this system',
  },
  accessDeniedDescription: {
    id: 'inventory.system-details.access-denied.description',
    defaultMessage:
      'You do not have permission to view this system in inventory.',
  },
  pageTitle: {
    id: 'inventory.system-details.page-title',
    defaultMessage: '{displayName} | Systems | Red Hat {platformName}',
  },
});

const centosApps = [
  {
    title: messages.overview,
    name: 'overview',
    component: OverviewTab,
    systemProfilePrefetched: true,
  },
  {
    title: messages.details,
    name: 'details',
    component: DetailsTab,
    systemProfilePrefetched: true,
  },
];

const appList = {
  'CENTOS-LINUX': centosApps,
  CENTOS: centosApps,
  RHEL: [
    {
      title: messages.overview,
      name: 'overview',
      component: OverviewTab,
      systemProfilePrefetched: true,
    },
    {
      title: messages.details,
      name: 'details',
      component: DetailsTab,
      systemProfilePrefetched: true,
    },
    {
      title: messages.content,
      name: 'patch',
      component: (props) => <ApplicationTab appName="patch" {...props} />,
      nonEdge: true,
    },
    {
      title: messages.advisor,
      name: 'advisor',
      component: (props) => <ApplicationTab appName="advisor" {...props} />,
    },
    {
      title: messages.vulnerability,
      name: 'vulnerabilities',
      component: (props) => (
        <ApplicationTab appName="vulnerability" {...props} />
      ),
    },
    {
      title: messages.compliance,
      name: 'compliance',
      component: (props) => <ApplicationTab appName="compliance" {...props} />,
      nonEdge: true,
      nonImage: true,
    },
  ],
};

const EMPTY_ENTITY = {};

const getEntityErrorStatus = (error) => {
  return error?.response?.status ?? error?.status;
};

const Inventory = () => {
  const intl = useIntl();
  const platformName = useLightspeedFeatureFlag();
  const chrome = useChrome();
  const { inventoryId } = useParams();
  const [searchParams] = useSearchParams();
  const store = useStore();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [availableApps, setAvailableApps] = useState([]);
  const [entityLookup, setEntityLookup] = useState({
    inventoryId,
    entity: {},
    error: null,
    loading: true,
  });
  const currentInventoryId = useRef(inventoryId);
  currentInventoryId.current = inventoryId;
  const entityRequestId = useRef(0);
  const hasCurrentEntityLookup = entityLookup.inventoryId === inventoryId;
  const entity = hasCurrentEntityLookup ? entityLookup.entity : EMPTY_ENTITY;
  const entityError = hasCurrentEntityLookup ? entityLookup.error : null;
  const entityLoading = !hasCurrentEntityLookup || entityLookup.loading;
  const entityErrorStatus = getEntityErrorStatus(entityError);

  const fetchEntity = useCallback(async () => {
    const requestedInventoryId = inventoryId;
    // SystemCard also refreshes the same ID after edits; keep the newest result
    // if two refreshes overlap.
    const requestId = ++entityRequestId.current;
    const isCurrentRequest = () =>
      currentInventoryId.current === requestedInventoryId &&
      entityRequestId.current === requestId;

    setEntityLookup((previousLookup) => ({
      inventoryId: requestedInventoryId,
      entity:
        previousLookup.inventoryId === requestedInventoryId
          ? previousLookup.entity
          : {},
      error: null,
      loading: true,
    }));

    try {
      const result = await defaultGetEntities(
        requestedInventoryId,
        { hasItems: true },
        { showTags: true },
      );
      if (isCurrentRequest()) {
        setEntityLookup({
          inventoryId: requestedInventoryId,
          entity: result?.results?.[0] || undefined,
          error: null,
          loading: false,
        });
      }
    } catch (error) {
      if (isCurrentRequest()) {
        console.error(error);
        const isNotFound = getEntityErrorStatus(error) === 404;
        setEntityLookup({
          inventoryId: requestedInventoryId,
          entity: undefined,
          error: isNotFound ? null : error,
          loading: false,
        });
      }
    }
  }, [inventoryId]);

  useEffect(() => {
    const handleFetchEntity = async () => {
      await fetchEntity();
    };
    handleFetchEntity();
  }, [fetchEntity]);

  const { cloud_provider: cloudProvider, host_type: hostType } = useSelector(
    ({ systemProfileStore }) => systemProfileStore?.systemProfile || [],
  );

  useEffect(() => {
    let osSlug =
      entity?.system_profile?.operating_system?.name
        .replace(' ', '-')
        .toUpperCase() || 'RHEL';

    let imageModeSystem = !!entity?.system_profile?.bootc_status;
    let newApps =
      entity &&
      appList[osSlug]?.map((app) => ({
        ...app,
        title: intl.formatMessage(app.title),
        isDisabled:
          (app.nonEdge && hostType === 'edge') ||
          (app.nonImage && imageModeSystem === true),
        'data-cy': `${app.name}-tab`,
      }));

    setAvailableApps(newApps);
  }, [entity, cloudProvider, hostType, intl]);

  const { hasAccess: canModifyHostByRbac } = useConditionalRBAC([
    REQUIRED_PERMISSION_TO_MODIFY_HOST_IN_GROUP(
      entity?.groups?.[0]?.id ?? null, // null stands for ungroupped hosts
    ),
  ]);

  const isKesselEnabled = useKesselMigrationFeatureFlag();
  const {
    canView: kesselCanView,
    canUpdate: kesselCanUpdate,
    canDelete: kesselCanDelete,
    isLoading: kesselPermissionsLoading,
  } = useHostDetailsKesselPermissions(inventoryId);

  // Kessel off: RBAC for delete and inline edit. Kessel on: Kessel relations (delete / update); disable while permissions load.
  const showDelete = isKesselEnabled
    ? !kesselPermissionsLoading && kesselCanDelete === true
    : canModifyHostByRbac;

  const writePermissions = isKesselEnabled
    ? !kesselPermissionsLoading && kesselCanUpdate === true
    : canModifyHostByRbac;

  useEffect(() => {
    chrome?.hideGlobalFilter?.(true);
    chrome.appAction('system-detail');
  }, [chrome]);

  useEffect(() => {
    if (inventoryId) {
      dispatch(actions.systemProfile(inventoryId));
    }
  }, [dispatch, inventoryId]);

  const additionalClasses = {
    'ins-c-inventory__detail--general-info':
      searchParams.get('appName') === 'overview' ||
      searchParams.get('appName') === 'details',
  };

  if (entity) {
    document.title = intl.formatMessage(messages.pageTitle, {
      displayName: entity.display_name,
      platformName,
    });
  }

  useEffect(() => {
    chrome?.appObjectId?.(entity?.id);
  }, [entity?.id]);

  const onTabSelect = useCallback(
    (_, __, appName) => {
      navigate(
        {
          search: `?appName=${appName}`,
        },
        { replace: true },
      );
    },
    [searchParams],
  );

  // Kessel can deny access when a host no longer exists. The inventory lookup
  // distinguishes a missing host from an existing host the user cannot view.
  if (
    hasCurrentEntityLookup &&
    !entityLoading &&
    entity === undefined &&
    !entityError
  ) {
    return (
      <div className="ins-entity-detail">
        <SystemNotFound inventoryId={inventoryId} />
      </div>
    );
  }

  if (
    hasCurrentEntityLookup &&
    entityError &&
    !(isKesselEnabled && entityErrorStatus === 403)
  ) {
    return (
      <div className="ins-entity-detail">
        <ErrorState />
      </div>
    );
  }

  if (!hasCurrentEntityLookup || entityLoading) {
    return (
      <Bullseye className="pf-v6-u-p-xl">
        <Spinner aria-label={intl.formatMessage(messages.loadingSystem)} />
      </Bullseye>
    );
  }

  if (isKesselEnabled && inventoryId) {
    if (entityErrorStatus === 403) {
      if (kesselPermissionsLoading) {
        return (
          <Bullseye className="pf-v6-u-p-xl">
            <Spinner
              aria-label={intl.formatMessage(messages.loadingPermissions)}
            />
          </Bullseye>
        );
      }

      if (kesselCanView === true) {
        return (
          <div className="ins-entity-detail">
            <ErrorState />
          </div>
        );
      }

      return (
        <AccessDenied
          title={intl.formatMessage(messages.accessDeniedTitle)}
          description={
            <div>{intl.formatMessage(messages.accessDeniedDescription)}</div>
          }
        />
      );
    }

    if (kesselPermissionsLoading) {
      return (
        <Bullseye className="pf-v6-u-p-xl">
          <Spinner
            aria-label={intl.formatMessage(messages.loadingPermissions)}
          />
        </Bullseye>
      );
    }

    if (kesselCanView === false) {
      return (
        <AccessDenied
          title={intl.formatMessage(messages.accessDeniedTitle)}
          description={
            <div>{intl.formatMessage(messages.accessDeniedDescription)}</div>
          }
        />
      );
    }
  }

  return (
    <InventoryDetail
      additionalClasses={additionalClasses}
      hideInvDrawer
      showDelete={showDelete}
      hideInvLink
      hideBack
      inventoryId={inventoryId}
      showTags
      showMainSection
      fallback=""
      store={store}
      isInventoryApp
      shouldWrapAsPage
      activeApp={searchParams.get('appName')}
      appList={availableApps}
      onTabSelect={onTabSelect}
      entity={entity}
      fetchEntity={fetchEntity}
      entityError={entityError}
      writePermissions={writePermissions}
    />
  );
};

Inventory.contextTypes = {
  store: PropTypes.object,
};

export default Inventory;

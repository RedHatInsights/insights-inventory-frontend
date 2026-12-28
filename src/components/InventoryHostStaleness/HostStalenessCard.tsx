import { useIntl } from 'react-intl';
import { stalenessSettingsMessages as messages } from './settingsMessages';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Flex,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Spinner,
  Title,
  Tooltip,
} from '@patternfly/react-core';
import HostStalenessSettings from './HostStalenessSettings';
import {
  daysToSecondsConversion,
  HostStalenessApiKey,
  hostStalenessApiKeys,
  omitId,
  secondsToDaysConversion,
} from './constants';
import {
  deleteStalenessData,
  fetchDefaultStalenessValues,
  fetchStalenessData,
  postStalenessData,
} from '../../api';
import { useAddNotification } from '@redhat-cloud-services/frontend-components-notifications/hooks';
import { updateStaleness } from '../../api/hostInventoryApi';
import { StalenessOutput } from '@redhat-cloud-services/host-inventory-client';
import { HostStalenessPopover } from './HostStalenessPopover';
import isEqual from 'lodash/isEqual';

interface HostStalenessCardProps {
  canModifyHostStaleness: boolean;
  /** When provided, shown instead of the default RBAC-oriented disabled Edit tooltip. */
  editDisabledTooltip?: string;
}

export type Staleness = {
  id?: string;
} & Partial<Record<HostStalenessApiKey, number>>;

const HostStalenessCard = ({
  canModifyHostStaleness,
  editDisabledTooltip,
}: HostStalenessCardProps) => {
  const intl = useIntl();
  const [lastSavedStaleness, setLastSavedStaleness] = useState<Staleness>({});
  const [staleness, setStaleness] = useState<Staleness>({});
  const [isEditing, setIsEditing] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isStalenessValid, setIsStalenessValid] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [defaultStaleness, setDefaultStaleness] = useState<Staleness>({});
  const addNotification = useAddNotification();

  const isStalenessModified = !isEqual(
    omitId(lastSavedStaleness),
    omitId(staleness),
  );
  const isStalenessDefault = isEqual(
    omitId(defaultStaleness),
    omitId(staleness),
  );

  const onModalToggle = () => {
    setIsModalOpen((prev) => !prev);
  };

  const onCancel = () => {
    setStaleness(lastSavedStaleness);
    setIsEditing((prev) => !prev);
  };

  const onSave = async () => {
    let apiData: Staleness = {};
    hostStalenessApiKeys.forEach(
      (apiKey) =>
        staleness[apiKey] &&
        (apiData[apiKey] = daysToSecondsConversion(staleness[apiKey], apiKey)),
    );

    const isSystemDefaultUsed = lastSavedStaleness.id === 'system_default';
    if (isSystemDefaultUsed) {
      postStalenessData(apiData)
        .then(() => {
          addNotification({
            variant: 'success',
            title: intl.formatMessage(messages.saved),
            description: intl.formatMessage(messages.saved),
            dismissable: true,
          });
          void fetchApiStalenessData();
          setIsEditing((prev) => !prev);
          setIsModalOpen(false);
        })
        .catch(() => {
          addNotification({
            variant: 'danger',
            title: intl.formatMessage(messages.saveError),
            description: intl.formatMessage(messages.saveError),
            dismissable: true,
          });
        });
    } else if (isStalenessDefault) {
      deleteStalenessData()
        .then(() => {
          addNotification({
            variant: 'success',
            title: intl.formatMessage(messages.saved),
            description: intl.formatMessage(messages.saved),
            dismissable: true,
          });
          void fetchApiStalenessData();
          setIsEditing((prev) => !prev);
          setIsModalOpen(false);
        })
        .catch(() => {
          addNotification({
            variant: 'danger',
            title: intl.formatMessage(messages.saveError),
            description: intl.formatMessage(messages.saveError),
            dismissable: true,
          });
        });
    } else {
      updateStaleness({ stalenessIn: apiData })
        .then(() => {
          addNotification({
            variant: 'success',
            title: intl.formatMessage(messages.saved),
            dismissable: true,
          });
          void fetchApiStalenessData();
          setIsEditing(!isEditing);
          setIsModalOpen(false);
        })
        .catch(() => {
          addNotification({
            variant: 'danger',
            title: intl.formatMessage(messages.saveError),
            dismissable: true,
          });
        });
    }
  };

  const fetchApiStalenessData = useCallback(async () => {
    let results: StalenessOutput = await fetchStalenessData();
    let newStaleness: Staleness = {};
    hostStalenessApiKeys.forEach(
      (apiKey) =>
        (newStaleness[apiKey] = secondsToDaysConversion(results[apiKey])),
    );
    newStaleness['id'] = results.id;
    setLastSavedStaleness(newStaleness);
    setStaleness(newStaleness);
  }, []);

  //keeps track of what default the backend wants
  const fetchDefaultValues = useCallback(async () => {
    let results: StalenessOutput = await fetchDefaultStalenessValues().catch(
      (err) => err,
    );
    let newDefaultStaleness: Staleness = {};

    (Object.keys(results) as (keyof StalenessOutput)[]).forEach((key) => {
      if ((hostStalenessApiKeys as readonly string[]).includes(key)) {
        const apiKey = key as HostStalenessApiKey;
        newDefaultStaleness[apiKey] = secondsToDaysConversion(results[apiKey]);
      }
    });

    setDefaultStaleness((hostStalenessDefaults) => ({
      ...hostStalenessDefaults,
      ...newDefaultStaleness,
    }));
  }, []);

  const batchedApi = useCallback(async () => {
    await fetchApiStalenessData();
    await fetchDefaultValues();
    setIsLoading(false);
  }, [fetchApiStalenessData, fetchDefaultValues]);

  useEffect(() => {
    void batchedApi();
  }, [batchedApi]);

  return (
    <React.Fragment>
      {!isLoading ? (
        <Card id={'HostStalenessCard'}>
          <CardHeader>
            <Title headingLevel="h4" size="xl" id="HostTitle">
              {intl.formatMessage(messages.cardTitle)}
              <HostStalenessPopover />
            </Title>
          </CardHeader>
          <CardBody>
            <p>{intl.formatMessage(messages.cardHelp)}</p>
            <Flex className="pf-v6-u-mt-md">
              <Title headingLevel="h6">
                {intl.formatMessage(messages.systemConfiguration)}
              </Title>
              {canModifyHostStaleness ? (
                <Button
                  variant="link"
                  role="button"
                  onClick={() => setIsEditing(true)}
                  ouiaId="edit-staleness-setting"
                  style={isEditing ? { visibility: 'hidden' } : {}}
                >
                  {intl.formatMessage(messages.edit)}
                </Button>
              ) : (
                <Tooltip
                  content={
                    editDisabledTooltip ??
                    intl.formatMessage(messages.rbacEditDisabled)
                  }
                >
                  <div>
                    <Button variant="link" isDisabled={true}>
                      {intl.formatMessage(messages.edit)}
                    </Button>
                  </div>
                </Tooltip>
              )}
            </Flex>
            <HostStalenessSettings
              isEditing={isEditing}
              staleness={staleness}
              setStaleness={setStaleness}
              isStalenessValid={isStalenessValid}
              setIsStalenessValid={setIsStalenessValid}
              defaultStaleness={defaultStaleness}
              isStalenessDefault={isStalenessDefault}
            />
            {isEditing && (
              <Flex justifyContent={{ default: 'justifyContentFlexStart' }}>
                <Button
                  className="pf-v6-u-mt-md"
                  size={'sm'}
                  onClick={onModalToggle}
                  isDisabled={!isStalenessModified || !isStalenessValid}
                >
                  {intl.formatMessage(messages.save)}
                </Button>
                <Button
                  className="pf-v6-u-mt-md"
                  size={'sm'}
                  variant="link"
                  onClick={onCancel}
                >
                  {intl.formatMessage(messages.cancel)}
                </Button>
                <Modal
                  variant="small"
                  isOpen={isModalOpen}
                  onClose={onModalToggle}
                  ouiaId="BasicModal"
                >
                  <ModalHeader
                    title={intl.formatMessage(messages.confirmTitle)}
                    titleIconVariant="warning"
                  />
                  <ModalBody>
                    {intl.formatMessage(messages.confirmBody)}
                  </ModalBody>
                  <ModalFooter>
                    <Button key="confirm" variant="primary" onClick={onSave}>
                      {intl.formatMessage(messages.update)}
                    </Button>
                    <Button key="cancel" variant="link" onClick={onModalToggle}>
                      {intl.formatMessage(messages.cancel)}
                    </Button>
                  </ModalFooter>
                </Modal>
              </Flex>
            )}
          </CardBody>
        </Card>
      ) : (
        <Spinner aria-label={intl.formatMessage(messages.loadingSettings)} />
      )}
    </React.Fragment>
  );
};

export default HostStalenessCard;

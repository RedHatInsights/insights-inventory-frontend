import { useIntl } from 'react-intl';
import { registrationMessages as messages } from '../../../messages';
import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import {
  Button,
  EmptyState,
  EmptyStateBody,
  EmptyStateVariant,
  Icon,
  MenuFooter,
  MenuToggle,
  Select,
  SelectList,
  SelectOption,
  Content,
  ContentVariants,
} from '@patternfly/react-core';
import {
  ExternalLinkAltIcon,
  PlusCircleIcon,
  SyncAltIcon,
  LockIcon,
} from '@patternfly/react-icons';
import { InsightsLink } from '@redhat-cloud-services/frontend-components/InsightsLink';
import { loadingActivationKeys } from '../../../constants';
import { ShowSelectedActivationKey } from './ShowSelectedActivationKey';
import { dispatchNotification } from '../../../Utilities/Dispatcher';
import { useAxiosWithPlatformInterceptors } from '@redhat-cloud-services/frontend-components-utilities/interceptors';
import { createActivationKey } from '../../../api';
import { useAddNotification } from '@redhat-cloud-services/frontend-components-notifications/hooks';
import { v4 as uuidv4 } from 'uuid';
import { useActivationKeyPermissions } from '../../../hooks/useActivationKeyPermissions';

const ActivationKeysList = ({ keys }) => {
  return keys.map((key, idx) => (
    <SelectOption
      key={`activation-key-${idx}`}
      width="100%"
      value={key}
      isDisabled={key.isDisabled}
    >
      {key.name}
    </SelectOption>
  ));
};

const FirstStep = ({
  createdKeyName,
  handleFetchKeys,
  keys,
  selectedKey,
  setIsModalOpen,
  setSelectedKey,
  setStep,
  step,
}) => {
  const intl = useIntl();
  const [isOpen, setOpen] = useState(false);
  const axios = useAxiosWithPlatformInterceptors();
  const addNotification = useAddNotification();
  const { data: permissions, isLoading: permissionsLoading } =
    useActivationKeyPermissions();

  const hasReadPermission = permissions?.canReadActivationKeys;
  const hasWritePermission = permissions?.canWriteActivationKeys;

  const handleActivationKeySelect = (selectedKeyDetails) => {
    setSelectedKey(selectedKeyDetails);
    step === 0 && setStep(1);
    setOpen(false);
  };

  useEffect(() => {
    if (createdKeyName) {
      for (let i = 0; i < keys.length; i++) {
        if (keys[i].name === createdKeyName) {
          handleActivationKeySelect(keys[i]);
        }
      }
    }
  }, [createdKeyName]);

  const handleOpenDropdown = async () => {
    setOpen(!isOpen);
    // Only fetch keys if we have read permission and not currently loading permissions
    if (!isOpen && !permissionsLoading && hasReadPermission) {
      const error = await handleFetchKeys();

      if (error) {
        setOpen(false);
      }
    }
  };

  const handleCreateActivationKey = () => {
    setIsModalOpen(true);
    setOpen(false);
  };

  const toggle = (toggleRef) => (
    <MenuToggle
      ref={toggleRef}
      onClick={() => handleOpenDropdown()}
      isExpanded={isOpen}
      style={{
        minWidth: '300px',
        marginTop: '8px',
        marginBottom: '8px',
      }}
    >
      {selectedKey?.name ?? intl.formatMessage(messages.selectActivationKey)}
    </MenuToggle>
  );

  const autoGenerateKey = async () => {
    const activationKeyName = uuidv4();

    const postResponse = await createActivationKey(axios, {
      name: activationKeyName,
      role: '',
      serviceLevel: '',
      usage: '',
    });

    if (postResponse.body?.id) {
      dispatchNotification(
        {
          variant: 'success',
          title: intl.formatMessage(messages.createdToast),
          description: intl.formatMessage(messages.keyAvailable, {
            name: postResponse.body.name,
          }),
        },
        addNotification,
      );

      handleActivationKeySelect(postResponse.body);
    } else if (postResponse.error) {
      dispatchNotification(
        {
          variant: 'danger',
          title: intl.formatMessage(messages.error),
          description: postResponse.error.message,
          dismissable: true,
          autoDismiss: false,
        },
        addNotification,
      );

      setOpen(false);
    }
  };

  return (
    <React.Fragment>
      <Content>
        <Content component={ContentVariants.p}>
          {intl.formatMessage(messages.keyIntro, {
            link: (chunks) => (
              <Content
                component={ContentVariants.a}
                href="https://docs.redhat.com/en/documentation/subscription_central/1-latest/html/getting_started_with_activation_keys_on_the_hybrid_cloud_console/index"
                rel="noopener noreferrer"
                target="_blank"
              >
                {chunks}
                <Icon className="pf-v6-u-ml-xs">
                  <ExternalLinkAltIcon color="var(--pf-t--global--text--color--link--default)" />
                </Icon>
              </Content>
            ),
          })}
        </Content>
      </Content>
      <div
        style={{
          fontWeight: 'var(--pf-t--global--font--weight--heading--bold)',
          marginTop: '16px',
        }}
        data-testid="select-activation-key"
      >
        {intl.formatMessage(messages.activationKey)}{' '}
        <span style={{ color: '#C9190B' }}>*</span>
      </div>
      <Select
        isOpen={isOpen}
        onSelect={(_, optionName) => handleActivationKeySelect(optionName)}
        selected={selectedKey}
        toggle={toggle}
      >
        <SelectList
          style={{
            maxHeight: '300px',
            overflowY: 'scroll',
            ...(!hasReadPermission &&
              !permissionsLoading && {
                minWidth: '500px',
              }),
          }}
        >
          {!hasReadPermission && !permissionsLoading ? (
            <li
              role="presentation"
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                padding: '32px 48px',
                textAlign: 'center',
                listStyle: 'none',
                width: '500px',
              }}
            >
              <LockIcon
                size="xl"
                style={{
                  fontSize: '64px',
                  color: 'var(--pf-t--global--icon--color--subtle)',
                  marginBottom: '16px',
                }}
              />
              <div
                style={{
                  fontSize: 'var(--pf-t--global--font--size--heading--md)',
                  fontWeight:
                    'var(--pf-t--global--font--weight--heading--default)',
                  marginBottom: '8px',
                  color: 'var(--pf-t--global--text--color--regular)',
                }}
              >
                {intl.formatMessage(messages.noAccess)}
              </div>
              <div
                style={{
                  fontSize: 'var(--pf-t--global--font--size--body--default)',
                  color: 'var(--pf-t--global--text--color--subtle)',
                  lineHeight: '1.5',
                }}
              >
                {intl.formatMessage(messages.noAccessHelp)}
              </div>
            </li>
          ) : keys === undefined || permissionsLoading ? (
            <ActivationKeysList keys={loadingActivationKeys} />
          ) : keys.length === 0 ? (
            <li role="presentation">
              <EmptyState icon={PlusCircleIcon} variant={EmptyStateVariant.xs}>
                <EmptyStateBody>
                  {intl.formatMessage(messages.noKeys)}
                </EmptyStateBody>
              </EmptyState>
            </li>
          ) : (
            <ActivationKeysList keys={keys} />
          )}
        </SelectList>
        {(hasReadPermission || !permissionsLoading) &&
          !(!hasReadPermission && !permissionsLoading) && (
            <MenuFooter>
              <Button
                variant="link"
                icon={<PlusCircleIcon />}
                isInline
                onClick={() => handleCreateActivationKey()}
                isDisabled={!hasWritePermission || permissionsLoading}
              >
                {intl.formatMessage(messages.createKey)}
              </Button>
              <br />
              <Button
                className="pf-v6-u-pt-sm"
                variant="link"
                icon={<SyncAltIcon />}
                isInline
                onClick={() => autoGenerateKey()}
                isDisabled={!hasWritePermission || permissionsLoading}
              >
                {intl.formatMessage(messages.autoGenerateKey)}
              </Button>
            </MenuFooter>
          )}
      </Select>
      <Content>
        <Content component={ContentVariants.p}>
          {intl.formatMessage(messages.manageKeys, {
            link: (chunks) => (
              <InsightsLink to="/activation-keys" app="connector">
                {chunks}
              </InsightsLink>
            ),
          })}
        </Content>
      </Content>
      {selectedKey?.id && (
        <ShowSelectedActivationKey selectedKey={selectedKey} />
      )}
    </React.Fragment>
  );
};

FirstStep.propTypes = {
  createdKeyName: PropTypes.string,
  handleFetchKeys: PropTypes.func,
  keys: PropTypes.array,
  selectedKey: PropTypes.object,
  setIsModalOpen: PropTypes.func,
  setSelectedKey: PropTypes.func,
  setStep: PropTypes.func,
  step: PropTypes.number,
};

export default FirstStep;

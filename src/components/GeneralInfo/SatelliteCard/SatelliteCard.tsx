import React, { type ComponentProps } from 'react';
import { defineMessages, useIntl, type MessageDescriptor } from 'react-intl';
import LoadingCard from '../LoadingCard';
import { generalInfoMessages } from '../messages';
import {
  SATELLITE_TAG_NAMESPACE,
  getSatelliteTagsFromEntityTags,
  type InventoryTag,
} from './satelliteTags';

const messages = defineMessages({
  title: {
    id: 'inventory.system-details.satellite.title',
    defaultMessage: 'Satellite',
  },
  activationKey: {
    id: 'inventory.system-details.satellite.activation-key',
    defaultMessage: 'Activation key',
  },
  contentView: {
    id: 'inventory.system-details.satellite.content-view',
    defaultMessage: 'Content view',
  },
  hostCollection: {
    id: 'inventory.system-details.satellite.host-collection',
    defaultMessage: 'Host collection',
  },
  hostgroup: {
    id: 'inventory.system-details.satellite.hostgroup',
    defaultMessage: 'Hostgroup',
  },
  lifecycleEnvironment: {
    id: 'inventory.system-details.satellite.lifecycle-environment',
    defaultMessage: 'Lifecycle environment',
  },
  location: {
    id: 'inventory.system-details.satellite.location',
    defaultMessage: 'Location',
  },
  organization: {
    id: 'inventory.system-details.satellite.organization',
    defaultMessage: 'Organization',
  },
  organizationId: {
    id: 'inventory.system-details.satellite.organization-id',
    defaultMessage: 'Organization ID',
  },
  organizationLabel: {
    id: 'inventory.system-details.satellite.organization-label',
    defaultMessage: 'Organization label',
  },
  satelliteInstanceId: {
    id: 'inventory.system-details.satellite.instance-id',
    defaultMessage: 'Satellite instance ID',
  },
});

type SatelliteField = {
  key: string;
  label: MessageDescriptor;
};

const SATELLITE_FIELDS: SatelliteField[] = [
  { key: 'activation_key', label: messages.activationKey },
  { key: 'content_view', label: messages.contentView },
  { key: 'host_collection', label: messages.hostCollection },
  { key: 'hostgroup', label: messages.hostgroup },
  { key: 'lifecycle_environment', label: messages.lifecycleEnvironment },
  { key: 'location', label: messages.location },
  { key: 'organization', label: messages.organization },
  { key: 'organization_id', label: messages.organizationId },
  { key: 'organization_label', label: messages.organizationLabel },
  { key: 'satellite_instance_id', label: messages.satelliteInstanceId },
];

const buildTagFilter = ({
  namespace,
  key,
  value,
}: {
  namespace: string;
  key: string;
  value: string;
}) =>
  `/${'?'}tags=${encodeURIComponent(namespace)}/${encodeURIComponent(
    key,
  )}=${encodeURIComponent(value)}`;

export type SatelliteCardEntity = {
  tags?: InventoryTag[];
};

export type SatelliteCardProps = {
  entity?: SatelliteCardEntity;
  satelliteTags?: InventoryTag[];
};

export const SatelliteCard = ({
  entity,
  satelliteTags: satelliteTagsProp,
}: SatelliteCardProps) => {
  const intl = useIntl();
  const satelliteTags =
    satelliteTagsProp ?? getSatelliteTagsFromEntityTags(entity?.tags);

  if (!satelliteTags.length) {
    return null;
  }

  const items = SATELLITE_FIELDS.map(({ key, label }) => {
    const tag = satelliteTags.find((t) => t?.key === key && t?.value);
    const value = tag?.value;
    const tagFilter = value
      ? buildTagFilter({ namespace: SATELLITE_TAG_NAMESPACE, key, value })
      : undefined;

    return {
      title: intl.formatMessage(label),
      value: value ?? intl.formatMessage(generalInfoMessages.notApplicable),
      ...(tagFilter ? { target: tagFilter } : {}),
    };
  });

  return (
    <LoadingCard
      title={intl.formatMessage(messages.title)}
      cardId="satellite-card"
      isLoading={false}
      items={items as unknown as ComponentProps<typeof LoadingCard>['items']}
    />
  );
};

export default SatelliteCard;

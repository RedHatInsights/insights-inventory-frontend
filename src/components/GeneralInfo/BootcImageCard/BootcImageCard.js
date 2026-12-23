import React from 'react';
import { defineMessages, useIntl } from 'react-intl';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';
import LoadingCard, { getDefaultColumnModifier } from '../LoadingCard';
import { bootcSelector } from '../selectors';
import { extraShape } from '../../../constants';

const messages = defineMessages({
  title: {
    id: 'inventory.system-details.bootc.title',
    defaultMessage: 'BOOTC',
  },
  bootedImage: {
    id: 'inventory.system-details.bootc.booted-image',
    defaultMessage: 'Booted Image',
  },
  bootedImageDigest: {
    id: 'inventory.system-details.bootc.booted-image-digest',
    defaultMessage: 'Booted Image Digest',
  },
  stagedImage: {
    id: 'inventory.system-details.bootc.staged-image',
    defaultMessage: 'Staged Image',
  },
  stagedImageDigest: {
    id: 'inventory.system-details.bootc.staged-image-digest',
    defaultMessage: 'Staged Image Digest',
  },
  availableImage: {
    id: 'inventory.system-details.bootc.available-image',
    defaultMessage: 'Available Image',
  },
  availableImageDigest: {
    id: 'inventory.system-details.bootc.available-image-digest',
    defaultMessage: 'Available Image Digest',
  },
  rollbackImage: {
    id: 'inventory.system-details.bootc.rollback-image',
    defaultMessage: 'Rollback Image',
  },
  rollbackImageDigest: {
    id: 'inventory.system-details.bootc.rollback-image-digest',
    defaultMessage: 'Rollback Image Digest',
  },
});

export const BootcImageCard = ({
  handleClick = () => undefined,
  extra = [],
}) => {
  const intl = useIntl();
  const { detailLoaded, bootc } = useSelector(
    ({ systemProfileStore: { systemProfile } }) => ({
      detailLoaded: systemProfile && systemProfile.loaded,
      bootc: bootcSelector(systemProfile),
    }),
  );

  const items = [
    ...[
      {
        title: intl.formatMessage(messages.bootedImage),
        value: bootc.bootedImage,
      },
    ],
    ...[
      {
        title: intl.formatMessage(messages.bootedImageDigest),
        value: bootc.bootedImageDigest,
      },
    ],
    ...[
      {
        title: intl.formatMessage(messages.stagedImage),
        value: bootc.stagedImage,
      },
    ],
    ...[
      {
        title: intl.formatMessage(messages.stagedImageDigest),
        value: bootc.stagedImageDigest,
      },
    ],
    ...[
      {
        title: intl.formatMessage(messages.availableImage),
        value: bootc.availableImage,
      },
    ],
    ...[
      {
        title: intl.formatMessage(messages.availableImageDigest),
        value: bootc.availableImageDigest,
      },
    ],
    ...[
      {
        title: intl.formatMessage(messages.rollbackImage),
        value: bootc.rollbackImage,
      },
    ],
    ...[
      {
        title: intl.formatMessage(messages.rollbackImageDigest),
        value: bootc.rollbackImageDigest,
      },
    ],
    ...extra.map(({ onClick, ...item }) => ({
      ...item,
      ...(onClick && { onClick: (e) => onClick(e, handleClick) }),
    })),
  ];
  return (
    <LoadingCard
      title={intl.formatMessage(messages.title)}
      isLoading={!detailLoaded}
      cardId="bootmc-card"
      columnModifier={getDefaultColumnModifier(items)}
      items={items}
    />
  );
};

BootcImageCard.propTypes = {
  detailLoaded: PropTypes.bool,
  handleClick: PropTypes.func,
  bootc: PropTypes.shape({
    bootedImage: PropTypes.string,
    bootedImageDigest: PropTypes.string,
    stagedImage: PropTypes.string,
    stagedImageDigest: PropTypes.string,
    availableImage: PropTypes.string,
    availableImageDigest: PropTypes.string,
    rollbackImage: PropTypes.string,
    rollbackImageDigest: PropTypes.string,
  }),
  extra: PropTypes.arrayOf(extraShape),
};

import React from 'react';
import { defineMessages, useIntl } from 'react-intl';
import PropTypes from 'prop-types';
import LoadingCard, { getDefaultColumnModifier } from '../LoadingCard';
import { generalMapper } from '../dataMapper';
import { generalInfoMessages } from '../messages';

const messages = defineMessages({
  title: {
    id: 'inventory.system-details.rhel-ai.title',
    defaultMessage: 'RHEL AI',
  },
  version: {
    id: 'inventory.system-details.rhel-ai.version',
    defaultMessage: 'Version',
  },
  gpuManufacturer: {
    id: 'inventory.system-details.rhel-ai.gpu-manufacturer',
    defaultMessage: 'GPU manufacturer',
  },
  modelsAvailable: {
    id: 'inventory.system-details.rhel-ai.models-available',
    defaultMessage: 'Models available',
  },
  modelName: {
    id: 'inventory.system-details.rhel-ai.model-name',
    defaultMessage: 'Model name',
  },
  numberOfGpus: {
    id: 'inventory.system-details.rhel-ai.number-of-gpus',
    defaultMessage: 'Number of GPUs',
  },
  gpuModel: {
    id: 'inventory.system-details.rhel-ai.gpu-model',
    defaultMessage: 'GPU model',
  },
  gpuMemory: {
    id: 'inventory.system-details.rhel-ai.gpu-memory',
    defaultMessage: 'GPU memory',
  },
});

const RhelAICard = ({ rhelAI, handleClick = () => undefined }) => {
  const intl = useIntl();
  const items = [
    {
      title: intl.formatMessage(messages.version),
      value: rhelAI?.rhel_ai_version_id,
    },
    ...(rhelAI?.gpu_models?.length > 0
      ? [
          {
            title: intl.formatMessage(messages.gpuManufacturer),
            value: rhelAI.gpu_models.map((model) => model.vendor),
          },
        ]
      : []),
    {
      title: intl.formatMessage(messages.modelsAvailable),
      value:
        rhelAI?.ai_models?.length ||
        intl.formatMessage(generalInfoMessages.none),
      target: 'models_available',
      onClick: () => {
        handleClick(
          intl.formatMessage(messages.modelsAvailable),
          generalMapper(
            rhelAI?.ai_models,
            intl.formatMessage(messages.modelName),
          ),
        );
      },
    },
    {
      title: intl.formatMessage(messages.numberOfGpus),
      value:
        rhelAI?.gpu_models?.length ||
        intl.formatMessage(generalInfoMessages.none),
    },
    ...(rhelAI?.gpu_models?.length > 0
      ? [
          {
            title: intl.formatMessage(messages.gpuModel),
            value: rhelAI.gpu_models.map((model) => model.name),
          },
        ]
      : []),
    ...(rhelAI?.gpu_models?.length > 0
      ? [
          {
            title: intl.formatMessage(messages.gpuMemory),
            value: rhelAI.gpu_models.map((model) => model.memory),
          },
        ]
      : []),
  ];

  return (
    <LoadingCard
      title={intl.formatMessage(messages.title)}
      cardId="rhel-ai-card"
      isLoading={false}
      columnModifier={getDefaultColumnModifier(items)}
      items={items}
    />
  );
};

RhelAICard.propTypes = {
  handleClick: PropTypes.func,
  rhelAI: PropTypes.shape({
    gpu_models: PropTypes.arrayOf(
      PropTypes.shape({
        name: PropTypes.string,
        count: PropTypes.number,
        vendor: PropTypes.string,
        memory: PropTypes.string,
      }),
    ),
    ai_models: PropTypes.arrayOf(PropTypes.string),
    rhel_ai_version_id: PropTypes.string,
    variant: PropTypes.string,
  }),
};

export default RhelAICard;

import React, { useEffect, useState, type ComponentProps } from 'react';
import { defineMessages, useIntl, type MessageDescriptor } from 'react-intl';
import LoadingCard from '../LoadingCard';
import instance from '@redhat-cloud-services/frontend-components-utilities/interceptors';
import { generalInfoMessages } from '../messages';

const messages = defineMessages({
  title: {
    id: 'inventory.system-details.image-builder.title',
    defaultMessage: 'Image builder',
  },
  name: {
    id: 'inventory.system-details.image-builder.name',
    defaultMessage: 'Name',
  },
  target: {
    id: 'inventory.system-details.image-builder.target',
    defaultMessage: 'Target',
  },
  amazonWebServices: {
    id: 'inventory.system-details.image-builder.target.aws',
    defaultMessage: 'Amazon Web Services',
  },
  microsoftAzure: {
    id: 'inventory.system-details.image-builder.target.azure',
    defaultMessage: 'Microsoft Azure',
  },
  googleCloud: {
    id: 'inventory.system-details.image-builder.target.gcp',
    defaultMessage: 'Google Cloud',
  },
  guestImage: {
    id: 'inventory.system-details.image-builder.target.guest-image',
    defaultMessage: 'Virtualization - Guest image (.qcow2)',
  },
  imageInstaller: {
    id: 'inventory.system-details.image-builder.target.image-installer',
    defaultMessage: 'Bare metal - Installer (.iso)',
  },
  networkInstaller: {
    id: 'inventory.system-details.image-builder.target.network-installer',
    defaultMessage: 'Network - Installer (.iso)',
  },
  oracleCloud: {
    id: 'inventory.system-details.image-builder.target.oci',
    defaultMessage: 'Oracle Cloud Infrastructure',
  },
  pxeTar: {
    id: 'inventory.system-details.image-builder.target.pxe-tar-xz',
    defaultMessage: 'Network - PXE boot (.tar.xz)',
  },
  vmwareDisk: {
    id: 'inventory.system-details.image-builder.target.vsphere',
    defaultMessage: 'VMware vSphere - Virtual disk (.vmdk)',
  },
  vmwareOva: {
    id: 'inventory.system-details.image-builder.target.vsphere-ova',
    defaultMessage: 'VMware vSphere - Open virtualization format (.ova)',
  },
  wsl: {
    id: 'inventory.system-details.image-builder.target.wsl',
    defaultMessage: 'WSL - Windows Subsystem for Linux (.wsl)',
  },
  rhelImageMode: {
    id: 'inventory.system-details.image-builder.target.rhel-image-mode',
    defaultMessage: 'RHEL Image Mode',
  },
});

const IMAGE_TYPE_DISPLAY_MAP: Record<string, MessageDescriptor> = {
  aws: messages.amazonWebServices,
  ami: messages.amazonWebServices,
  azure: messages.microsoftAzure,
  vhd: messages.microsoftAzure,
  gcp: messages.googleCloud,
  'guest-image': messages.guestImage,
  'image-installer': messages.imageInstaller,
  'network-installer': messages.networkInstaller,
  oci: messages.oracleCloud,
  'pxe-tar-xz': messages.pxeTar,
  vsphere: messages.vmwareDisk,
  'vsphere-ova': messages.vmwareOva,
  wsl: messages.wsl,
  'bootable-container-iso': messages.rhelImageMode,
};

export const mapImageType = (
  rawType: string | undefined,
  intl?: Pick<ReturnType<typeof useIntl>, 'formatMessage'>,
): string => {
  if (!rawType) {
    return (
      intl?.formatMessage(generalInfoMessages.notAvailable) ?? 'Not available'
    );
  }

  const mapped = IMAGE_TYPE_DISPLAY_MAP[rawType];
  if (mapped) {
    return (
      intl?.formatMessage(mapped) ??
      (typeof mapped.defaultMessage === 'string' ? mapped.defaultMessage : '')
    );
  }

  console.error(
    `[ImageBuilderCard] Unknown image type "${rawType}" — displaying raw value`,
  );
  return rawType;
};

type BlueprintData = {
  name?: string;
  image_requests?: Array<{ image_type?: string }>;
};

export type ImageBuilderCardProps = {
  blueprintId: string;
};

export const ImageBuilderCard = ({ blueprintId }: ImageBuilderCardProps) => {
  const intl = useIntl();
  const [blueprint, setBlueprint] = useState<BlueprintData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const fetchBlueprint = async () => {
      try {
        const data = await instance.get<BlueprintData, BlueprintData>(
          `/api/image-builder/v1/blueprints/${blueprintId}`,
        );
        if (!cancelled) {
          setBlueprint(data);
        }
      } catch {
        if (!cancelled) {
          setBlueprint(null);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void fetchBlueprint();
    return () => {
      cancelled = true;
    };
  }, [blueprintId]);

  const imageType = blueprint?.image_requests?.[0]?.image_type;
  const blueprintName = blueprint?.name;
  const linkHref = `/insights/image-builder?blueprint_id=${blueprintId}`;

  const items = [
    {
      title: intl.formatMessage(messages.name),
      value: blueprintName ? (
        <a href={linkHref}>{blueprintName}</a>
      ) : (
        intl.formatMessage(generalInfoMessages.notAvailable)
      ),
    },
    {
      title: intl.formatMessage(messages.target),
      value: mapImageType(imageType, intl),
    },
  ];

  return (
    <LoadingCard
      title={intl.formatMessage(messages.title)}
      cardId="image-builder-card"
      isLoading={isLoading}
      items={items as unknown as ComponentProps<typeof LoadingCard>['items']}
    />
  );
};

export default ImageBuilderCard;

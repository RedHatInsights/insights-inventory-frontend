import React from 'react';
import {
  Skeleton,
  SkeletonSize,
} from '@redhat-cloud-services/frontend-components/Skeleton';

export const dataCollectionLink =
  'https://www.redhat.com/en/technologies/management/insights/data-application-security#section-data-collection';

export const usingProxyLink =
  'https://docs.redhat.com/en/documentation/red_hat_lightspeed/1-latest/html/connecting_your_rhel_systems_through_the_red_hat_lightspeed_proxy/index';

export const usingSatelliteLink =
  'https://docs.redhat.com/en/documentation/red_hat_satellite/6.16/html/managing_hosts/monitoring-hosts-by-using-red-hat-insights#configuring_synchronization_of_insights_recommendations_for_hosts_managing-hosts';

export const remoteHostConfigLink =
  'https://docs.redhat.com/en/documentation/red_hat_lightspeed/1-latest/html/remote_host_configuration_and_management/index';

export const monitoringHostsLink =
  'https://docs.redhat.com/en/documentation/red_hat_satellite/6.14/html/managing_hosts/Monitoring_Hosts_Using_Red_Hat_Insights_managing-hosts#deploying-red-hat-insights-using-the-ansible-role_managing-hosts';

export const convertLinuxToRHEL =
  'https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/8/html/converting_from_a_linux_distribution_to_rhel_using_the_convert2rhel_utility/converting-using-lightspeed_converting-from-a-linux-distribution-to-rhel#converting-using-lightspeed_converting-from-a-linux-distribution-to-rhel';

export const rhel7LifecycleSupport =
  'https://access.redhat.com/support/policy/updates/rhel7-els-support-maintenance-policy';

export const insightsClientRegister = 'insights-client --register';

export const yumInstallInsightsClient = 'yum install insights-client';

export const centosInstallRHC = `curl -o /etc/pki/rpm-gpg/RPM-GPG-KEY-redhat-release https://security.access.redhat.com/data/fd431d51.txt

curl -o /etc/yum.repos.d/client-tools-for-rhel-7-server.repo https://cdn-public.redhat.com/content/public/repofiles/client-tools-for-rhel-7-server.repo

yum install -y subscription-manager subscription-manager-rhsm-certificates insights-client rhc rhc-worker-script`;

const SAFE_SHELL_TOKEN = /^[A-Za-z0-9_@%+=:,./-]+(?![\s\S])/;

export const shellQuote = (value) => {
  const str = String(value);
  if (SAFE_SHELL_TOKEN.test(str)) {
    return str;
  }
  return `'${str.replace(/'/g, "'\\''")}'`;
};

export const rhcConnect = (activationKey, orgId) => {
  if (!activationKey?.name) {
    throw new Error('rhcConnect requires an activation key with a name');
  }
  return `rhc connect --activation-key ${shellQuote(activationKey.name)} --organization ${shellQuote(orgId)}`;
};

export const installWorkerPlaybook = 'dnf install -y rhc-worker-playbook';

export const subManagerRegister = (activationKey, orgId) => {
  if (!activationKey?.name) {
    throw new Error(
      'subManagerRegister requires an activation key with a name',
    );
  }
  return `subscription-manager register --activationkey ${shellQuote(activationKey.name)} --org ${shellQuote(orgId)}`;
};

export const loadingActivationKeys = [
  {
    name: <Skeleton size={SkeletonSize.sm} />,
  },
  {
    name: <Skeleton size={SkeletonSize.sm} />,
  },
  {
    name: <Skeleton size={SkeletonSize.sm} />,
  },
  {
    name: <Skeleton size={SkeletonSize.sm} />,
  },
  {
    name: <Skeleton size={SkeletonSize.sm} />,
  },
];

export const centosRadio = 'centos-radio';
export const rhel7Radio = 'rhel7-radio';
export const rhel8Radio = 'rhel8-radio';
export const rhel9Radio = 'rhel9-radio';

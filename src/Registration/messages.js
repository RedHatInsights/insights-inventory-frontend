import { defineMessages } from 'react-intl';

export const registrationMessages = defineMessages({
  regAssistantDescriptionInsights: {
    id: 'inventory.registration.reg-assistant-description-insights',
    defaultMessage:
      'The Insights for RHEL registration assistant will guide you through the setup process for the Red Hat Insights client.',
  },
  regAssistantDescriptionLightspeed: {
    id: 'inventory.registration.reg-assistant-description-lightspeed',
    defaultMessage:
      'The Red Hat Lightspeed registration assistant will guide you through the setup process.',
  },
  dataCollectionInsights: {
    id: 'inventory.registration.data-collection-insights',
    defaultMessage:
      "Learn more about Red Hat Insights' data collection and controls",
  },
  dataCollectionLightspeed: {
    id: 'inventory.registration.data-collection-lightspeed',
    defaultMessage:
      "Learn more about Red Hat Lightspeed's data collection and controls",
  },
  usingProxyInsights: {
    id: 'inventory.registration.using-proxy-insights',
    defaultMessage:
      'Red Hat Insights proxy - learn how to connect to Red Hat Insights using a proxy',
  },
  usingProxyLightspeed: {
    id: 'inventory.registration.using-proxy-lightspeed',
    defaultMessage:
      'Red Hat Lightspeed proxy - learn how to connect to Red Hat Lightspeed using a proxy',
  },
  usingSatelliteInsights: {
    id: 'inventory.registration.using-satellite-insights',
    defaultMessage:
      'Red Hat Satellite - learn how to connect systems to Red Hat Insights at scale with Red Hat Satellite',
  },
  usingSatelliteLightspeed: {
    id: 'inventory.registration.using-satellite-lightspeed',
    defaultMessage:
      'Red Hat Satellite - learn how to connect systems to Red Hat Lightspeed at scale with Red Hat Satellite',
  },
  automateWithSatelliteInsights: {
    id: 'inventory.registration.automate-with-satellite-insights',
    defaultMessage:
      'Looking for ways to automate Insights registration with Satellite? Read the following article:',
  },
  automateWithSatelliteLightspeed: {
    id: 'inventory.registration.automate-with-satellite-lightspeed',
    defaultMessage:
      'Looking for ways to automate Red Hat Lightspeed registration with Satellite? Read the following article:',
  },
  centosRegisterInsights: {
    id: 'inventory.registration.centos-register-insights',
    defaultMessage:
      'Registering CentOS Linux 7 to Insights is only supported for the conversion of CentOS Linux 7 to Red Hat Enterprise Linux using Red Hat Insights.',
  },
  centosRegisterLightspeed: {
    id: 'inventory.registration.centos-register-lightspeed',
    defaultMessage:
      'Registering CentOS Linux 7 to Red Hat Lightspeed is only supported for the conversion of CentOS Linux 7 to Red Hat Enterprise Linux using Red Hat Lightspeed.',
  },
  connectToInsights: {
    id: 'inventory.registration.connect-to-insights',
    defaultMessage: 'Connect to Insights.',
  },
  connectToLightspeed: {
    id: 'inventory.registration.connect-to-lightspeed',
    defaultMessage: 'Connect to Red Hat Lightspeed.',
  },
  contentRunCommands: {
    id: 'inventory.registration.content-run-commands',
    defaultMessage:
      'Run the following commands in the terminal of your RHEL system with root privileges',
  },
  title: {
    id: 'inventory.registration.title',
    defaultMessage: 'Registration Assistant',
  },
  documentTitle: {
    id: 'inventory.registration.document-title',
    defaultMessage: 'Registration Assistant - Inventory',
  },
  loading: {
    id: 'inventory.registration.loading',
    defaultMessage: 'Loading',
  },
  copy: {
    id: 'inventory.registration.copy',
    defaultMessage: 'Copy to clipboard',
  },
  copied: {
    id: 'inventory.registration.copied',
    defaultMessage: 'Successfully copied to clipboard!',
  },
  selectActivationKey: {
    id: 'inventory.registration.select-activation-key',
    defaultMessage: 'Select activation key',
  },
  activationKey: {
    id: 'inventory.registration.activation-key',
    defaultMessage: 'Activation key',
  },
  selectOperatingSystem: {
    id: 'inventory.registration.select-operating-system',
    defaultMessage: 'Select operating system',
  },
  registerOperatingSystem: {
    id: 'inventory.registration.register-operating-system',
    defaultMessage: 'Register {os}',
  },
  selectOperatingSystemHelp: {
    id: 'inventory.registration.select-operating-system-help',
    defaultMessage: 'Select the OS your system is running.',
  },
  centos: {
    id: 'inventory.registration.centos',
    defaultMessage: 'CentOS Linux 7',
  },
  rhel7: {
    id: 'inventory.registration.rhel7',
    defaultMessage: 'RHEL 7',
  },
  rhel8: {
    id: 'inventory.registration.rhel8',
    defaultMessage: 'RHEL 8',
  },
  rhel9: {
    id: 'inventory.registration.rhel9',
    defaultMessage: 'RHEL 9 or later',
  },
  error: {
    id: 'inventory.registration.error',
    defaultMessage: 'Error',
  },
  created: {
    id: 'inventory.registration.created',
    defaultMessage: 'Activation key created',
  },
  createdToast: {
    id: 'inventory.registration.created-toast',
    defaultMessage: 'Activation key created successfully',
  },
  keyAvailable: {
    id: 'inventory.registration.key-available',
    defaultMessage: '{name} is now available for use.',
  },
  createdBody: {
    id: 'inventory.registration.created-body',
    defaultMessage:
      '<strong>{name}</strong> is now available for use. Close to continue with registration assistant.',
  },
  close: {
    id: 'inventory.registration.close',
    defaultMessage: 'Close',
  },
  noKeys: {
    id: 'inventory.registration.no-keys',
    defaultMessage: 'No activation keys yet',
  },
  noAccess: {
    id: 'inventory.registration.no-access',
    defaultMessage: 'You do not have access to view activation keys',
  },
  noAccessHelp: {
    id: 'inventory.registration.no-access-help',
    defaultMessage:
      'To select an activation key, you must be granted a minimum of activation key permissions from your Organization Administrator.',
  },
  createKey: {
    id: 'inventory.registration.create-key',
    defaultMessage: 'Create activation key',
  },
  autoGenerateKey: {
    id: 'inventory.registration.auto-generate-key',
    defaultMessage: 'Auto-generate activation key',
  },
  keyIntro: {
    id: 'inventory.registration.key-intro',
    defaultMessage:
      'You need an <link>activation key</link> to register. An activation key is a pre-shared token that enables authorized users to register and auto-configure systems.',
  },
  manageKeys: {
    id: 'inventory.registration.manage-keys',
    defaultMessage:
      'You can manage activation keys on the <link>Activation keys page.</link>',
  },
  showSelectedKey: {
    id: 'inventory.registration.show-selected-key',
    defaultMessage: 'Show selected activation key',
  },
  name: {
    id: 'inventory.registration.name',
    defaultMessage: 'Name',
  },
  description: {
    id: 'inventory.registration.description',
    defaultMessage: 'Description',
  },
  workload: {
    id: 'inventory.registration.workload',
    defaultMessage: 'Workload',
  },
  role: {
    id: 'inventory.registration.role',
    defaultMessage: 'Role',
  },
  sla: {
    id: 'inventory.registration.sla',
    defaultMessage: 'Service level agreement(SLA)',
  },
  usage: {
    id: 'inventory.registration.usage',
    defaultMessage: 'Usage',
  },
  notDefined: {
    id: 'inventory.registration.not-defined',
    defaultMessage: 'Not defined',
  },
  inventoryLink: {
    id: 'inventory.registration.inventory-link',
    defaultMessage: 'Navigate to the <link>Systems Inventory page</link>',
  },
  inventoryWait: {
    id: 'inventory.registration.inventory-wait',
    defaultMessage:
      'It can take a couple of minutes for your system to appear.',
  },
  remoteHostOptions: {
    id: 'inventory.registration.remote-host-options',
    defaultMessage:
      'Read more about Remote host configuration (RHC) options and levels of connectivity:',
  },
  remoteHostDocs: {
    id: 'inventory.registration.remote-host-docs',
    defaultMessage:
      'Remote Host Configuration and Management | Red Hat Product Documentation',
  },
  monitoringHosts: {
    id: 'inventory.registration.monitoring-hosts',
    defaultMessage: 'Monitoring Hosts Using {platform}',
  },
  convertingLightspeed: {
    id: 'inventory.registration.converting-lightspeed',
    defaultMessage: 'Converting using Red Hat Lightspeed',
  },
  convertingInsights: {
    id: 'inventory.registration.converting-insights',
    defaultMessage: 'Converting using Insights',
  },
  installRemoteHost: {
    id: 'inventory.registration.install-remote-host',
    defaultMessage: 'Install <link>Remote host configuration</link>',
  },
  rhel7SupportEnded: {
    id: 'inventory.registration.rhel7-support-ended',
    defaultMessage: "RHEL 7's maintenance support phase has ended.",
  },
  rhel7SupportLink: {
    id: 'inventory.registration.rhel7-support-link',
    defaultMessage:
      'Red Hat Enterprise Linux 7 Extended Lifecycle Support Maintenance Policy',
  },
  subscriptionManager: {
    id: 'inventory.registration.subscription-manager',
    defaultMessage: 'Connect your system to the subscription manager',
  },
  subscriptionManagerFull: {
    id: 'inventory.registration.subscription-manager-full',
    defaultMessage: 'Connect your system to the subscription manager.',
  },
  connectivity: {
    id: 'inventory.registration.connectivity',
    defaultMessage:
      'This provides a basic level of connectivity in {platform}.',
  },
  installInsightsClient: {
    id: 'inventory.registration.install-insights-client',
    defaultMessage: 'Install the insights-client tool.',
  },
  recommendations: {
    id: 'inventory.registration.recommendations',
    defaultMessage: 'This allows {platform} to provide recommendations.',
  },
  analytics: {
    id: 'inventory.registration.analytics',
    defaultMessage: 'This allows {platform} to provide analytics.',
  },
  rhel9Remediations: {
    id: 'inventory.registration.rhel9-remediations',
    defaultMessage:
      'To register the system with the default feature level and ensure the system executes the remediations and tasks from {platform}:',
  },
});

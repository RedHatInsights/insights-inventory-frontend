import { registrationMessages as messages } from '../../messages';
import CentosLinuxRegContent from './CentosLinuxRegContent';
import RHEL8RegContent from './RHEL8RegContent';
import RHEL7RegContent from './RHEL7RegContent';
import RHEL9RegContent from './RHEL9RegContent';
import {
  centosRadio,
  rhel7Radio,
  rhel8Radio,
  rhel9Radio,
} from '../../constants';

export const operatingSystemList = [
  {
    id: centosRadio,
    label: messages.centos,
    content: CentosLinuxRegContent,
  },
  {
    id: rhel7Radio,
    label: messages.rhel7,
    content: RHEL7RegContent,
  },
  {
    id: rhel8Radio,
    label: messages.rhel8,
    content: RHEL8RegContent,
  },
  {
    id: rhel9Radio,
    label: messages.rhel9,
    content: RHEL9RegContent,
  },
];

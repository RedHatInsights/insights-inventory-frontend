import { dateRangeFilterSpec } from '../dateRangeFilterSpec';
import { RELATIVE_DATE_RANGE_OPTIONS } from '../../constants';
import type { FilterSpec, SingleSelectFilterSpec } from '../types';

const APP_NAME = 'compliance' as const;

export const policyAssignmentSpec: SingleSelectFilterSpec = {
  type: 'single-select',
  appName: APP_NAME,
  filterId: 'policy_assignment',
  title: 'Policies',
  defaultValue: [],
  placeholder: 'Filter by policies',
  options: [
    { label: 'Present', value: 'assigned' },
    { label: 'Not present', value: 'not_assigned' },
  ],
};

export const complianceLastScanSpec = dateRangeFilterSpec({
  appName: APP_NAME,
  filterId: 'compliance_last_scan',
  title: 'Last scan',
  chipTitle: 'Last compliance scan',
  placeholder: 'Filter by last scan',
  ouiaId: 'SystemsViewComplianceLastScanFilter',
  options: RELATIVE_DATE_RANGE_OPTIONS,
});

export const complianceFilterSpecs: readonly FilterSpec[] = [
  policyAssignmentSpec,
  complianceLastScanSpec,
];

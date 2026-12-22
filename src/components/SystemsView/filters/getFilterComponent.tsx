import React, { type ReactElement } from 'react';
import { DataViewTextFilter } from '@patternfly/react-data-view';
import { DataViewCheckboxFilter } from './DataViewCheckboxFilter';
import { DataViewSingleSelectFilter } from './DataViewSingleSelectFilter';
import { DateRangeToolbarFilter } from './DateRangeToolbarFilter';
import {
  DataViewCustomFilter,
  type DataViewCustomFilterProps,
} from './DataViewCustomFilter';
import type { BoundFilter, FilterSpec } from './types';

/**
 * PatternFly child for `DataViewFilters`. Returns the PF filter element
 * itself so `value` / `onChange` / `showToolbarItem` inject onto that node.
 *
 *  @param spec - Discriminated filter spec (`text` | `checkbox` | `custom`)
 *  @returns    A `DataViewTextFilter`, `DataViewCheckboxFilter`, `DataViewSingleSelectFilter`, or `DataViewCustomFilter` element
 */
export const getFilterComponent = (
  spec: FilterSpec | BoundFilter,
): ReactElement => {
  switch (spec.type) {
    case 'text':
      return (
        <DataViewTextFilter
          key={spec.filterId}
          filterId={spec.filterId}
          title={spec.title}
          chipTitle={spec.chipTitle}
          placeholder={spec.placeholder}
        />
      );
    case 'checkbox':
      return (
        <DataViewCheckboxFilter
          key={spec.filterId}
          filterId={spec.filterId}
          title={spec.title}
          placeholder={spec.placeholder}
          options={spec.options}
        />
      );
    case 'single-select':
      return (
        <DataViewSingleSelectFilter
          key={spec.filterId}
          filterId={spec.filterId}
          title={spec.title}
          placeholder={spec.placeholder}
          options={spec.options}
        />
      );
    case 'date-range':
      return (
        <DateRangeToolbarFilter
          key={spec.filterId}
          filterId={spec.filterId}
          title={spec.title}
          chipTitle={spec.chipTitle}
          placeholder={spec.placeholder}
          ouiaId={spec.ouiaId}
          options={spec.options}
        />
      );
    case 'custom':
      return (
        <DataViewCustomFilter<unknown>
          key={spec.filterId}
          filterId={spec.filterId}
          title={spec.title}
          placeholder={spec.placeholder}
          ouiaId={spec.ouiaId}
          isMultiGroup={spec.isMultiGroup}
          filterComponent={
            spec.filterComponent as DataViewCustomFilterProps<unknown>['filterComponent']
          }
          filterProps={'filterProps' in spec ? spec.filterProps : undefined}
          createLabel={
            spec.createLabel as DataViewCustomFilterProps<unknown>['createLabel']
          }
          deleteLabel={
            spec.deleteLabel as DataViewCustomFilterProps<unknown>['deleteLabel']
          }
        />
      );
  }
};

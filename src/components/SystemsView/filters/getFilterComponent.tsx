import React, { type ReactElement, type ReactNode } from 'react';
import type { IntlShape } from 'react-intl';
import { DataViewTextFilter } from '@patternfly/react-data-view';
import { DataViewCheckboxFilter } from './DataViewCheckboxFilter';
import { DataViewSingleSelectFilter } from './DataViewSingleSelectFilter';
import { DateRangeToolbarFilter } from './DateRangeToolbarFilter';
import {
  DataViewCustomFilter,
  type DataViewCustomFilterProps,
} from './DataViewCustomFilter';
import type { BoundFilter, FilterMessageDescriptor, FilterSpec } from './types';

/**
 * PatternFly child for `DataViewFilters`. Returns the PF filter element
 * itself so `value` / `onChange` / `showToolbarItem` inject onto that node.
 *
 *  @param spec - Discriminated filter spec (`text` | `checkbox` | `custom`)
 *  @returns    A `DataViewTextFilter`, `DataViewCheckboxFilter`, `DataViewSingleSelectFilter`, or `DataViewCustomFilter` element
 */

/** Resolve catalog-backed filter labels before passing them to PatternFly. */
export const localizeFilterSpec = (
  spec: FilterSpec | BoundFilter,
  intl: IntlShape,
): FilterSpec | BoundFilter => {
  const formatMessage = (
    message: NonNullable<typeof spec.messages>['title'],
    fallback?: string,
  ) => (message ? intl.formatMessage(message) : (fallback ?? ''));

  const title = formatMessage(spec.messages?.title, spec.title);
  const placeholder = formatMessage(
    spec.messages?.placeholder,
    spec.placeholder,
  );

  if (spec.type === 'text') {
    return {
      ...spec,
      title,
      placeholder,
      chipTitle: formatMessage(spec.messages?.chipTitle, spec.chipTitle),
    };
  }

  const localizeOption = <
    T extends {
      label: ReactNode;
      message?: FilterMessageDescriptor;
    },
  >(
    option: T,
  ): T =>
    option.message
      ? ({ ...option, label: intl.formatMessage(option.message) } as T)
      : option;

  if (spec.type === 'date-range') {
    return {
      ...spec,
      title,
      placeholder,
      options: spec.options.map(localizeOption),
    };
  }

  if ('options' in spec) {
    return {
      ...spec,
      title,
      placeholder,
      options: spec.options.map(localizeOption),
    };
  }

  return { ...spec, title, placeholder };
};

export const getFilterComponent = (
  spec: FilterSpec | BoundFilter,
): ReactElement => {
  switch (spec.type) {
    case 'text':
      return (
        <DataViewTextFilter
          key={spec.filterId}
          filterId={spec.filterId}
          title={spec.title ?? spec.messages?.title?.defaultMessage ?? ''}
          chipTitle={spec.chipTitle ?? spec.messages?.chipTitle?.defaultMessage}
          placeholder={
            spec.placeholder ?? spec.messages?.placeholder?.defaultMessage
          }
        />
      );
    case 'checkbox':
      return (
        <DataViewCheckboxFilter
          key={spec.filterId}
          filterId={spec.filterId}
          title={spec.title ?? spec.messages?.title?.defaultMessage ?? ''}
          placeholder={
            spec.placeholder ?? spec.messages?.placeholder?.defaultMessage
          }
          options={spec.options}
        />
      );
    case 'single-select':
      return (
        <DataViewSingleSelectFilter
          key={spec.filterId}
          filterId={spec.filterId}
          title={spec.title ?? spec.messages?.title?.defaultMessage ?? ''}
          placeholder={
            spec.placeholder ?? spec.messages?.placeholder?.defaultMessage
          }
          options={spec.options}
        />
      );
    case 'date-range':
      return (
        <DateRangeToolbarFilter
          key={spec.filterId}
          filterId={spec.filterId}
          title={spec.title ?? spec.messages?.title?.defaultMessage ?? ''}
          placeholder={
            spec.placeholder ?? spec.messages?.placeholder?.defaultMessage
          }
          ouiaId={spec.ouiaId}
          options={spec.options}
        />
      );
    case 'custom':
      return (
        <DataViewCustomFilter<unknown>
          key={spec.filterId}
          filterId={spec.filterId}
          title={spec.title ?? spec.messages?.title?.defaultMessage ?? ''}
          placeholder={
            spec.placeholder ?? spec.messages?.placeholder?.defaultMessage
          }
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

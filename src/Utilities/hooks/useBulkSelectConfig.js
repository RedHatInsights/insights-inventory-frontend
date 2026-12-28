import { useIntl } from 'react-intl';
import { sharedMessages } from '../../i18n/sharedMessages';
import { Spinner } from '@patternfly/react-core';
import flatten from 'lodash/flatten';
import map from 'lodash/map';
import React, { Fragment, useCallback, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import * as actions from '../../store/actions';
import { loadSystems } from '../sharedFunctions';
import useFetchBatched from './useFetchBatched';

export const useBulkSelectConfig = (
  selected,
  total,
  rows,
  loaded,
  pageSelected,
  /** When set (e.g. workspace systems tab), bulk select is scoped to this group id. */
  groupId,
) => {
  const intl = useIntl();
  const [isBulkLoading, setBulkLoading] = useState(false);
  const { fetchBatched } = useFetchBatched();
  const dispatch = useDispatch();
  const onSelectRows = (id, isSelected) =>
    dispatch(actions.selectEntity(id, isSelected));
  const calculateSelected = () => (selected ? selected.size : 0);
  const { activeFilters } = useSelector(({ entities }) => entities);
  const noneSelected = selected ? selected.size === 0 : true;

  const getEntitiesWrapper = async (filters, { page, per_page }) => {
    const resp = loadSystems({ page, per_page, ...filters });

    const data = await resp.payload;
    return data;
  };

  const calculateChecked = (rows = [], selected) =>
    rows.every(({ id }) => selected && selected.has(id))
      ? rows.length > 0
      : rows.some(({ id }) => selected && selected.has(id)) && null;

  const fetchAllSystemIds = useCallback(
    (filters, total) => {
      return fetchBatched(getEntitiesWrapper, total, filters);
    },
    [fetchBatched],
  );

  const selectAllIds = async (selected = true) => {
    setBulkLoading(true);
    const data = await fetchAllSystemIds(
      {
        filters: groupId
          ? [...activeFilters, { hostGroupFilter: [groupId] }]
          : activeFilters,
      },
      total,
    );
    const results = flatten(map(data, 'results'));
    dispatch(actions.selectEntity(results, selected));
    setBulkLoading(false);
  };

  return {
    id: 'bulk-select-systems',
    count: selected ? selected.size : 0,
    items: [
      {
        title: intl.formatMessage(sharedMessages.legacySelectNone),
        onClick: () => onSelectRows(-1, false),
        props: { isDisabled: noneSelected },
      },
      {
        ...(loaded && rows && rows.length > 0
          ? {
              title: intl.formatMessage(
                pageSelected
                  ? sharedMessages.legacyDeselectPage
                  : sharedMessages.legacySelectPage,
                { count: rows.length },
              ),
              onClick: () => onSelectRows(0, !pageSelected),
            }
          : {}),
      },
      {
        ...(loaded && rows && rows.length > 0
          ? {
              title: intl.formatMessage(sharedMessages.legacySelectAll, {
                count: total ?? 0,
              }),
              onClick: async () => {
                await selectAllIds();
              },
            }
          : {}),
      },
    ],
    checked: calculateChecked(rows, selected),
    onSelect: (value) => {
      onSelectRows(0, value);
    },
    ...(isBulkLoading
      ? {
          isDisabled: isBulkLoading,
          toggleProps: {
            children: [
              <Fragment key="sd">
                <Spinner size="md" />
                {'\u00a0'}
                <span id="bulk-select-systems-toggle-checkbox-text">
                  {intl.formatMessage(sharedMessages.bulkSelected, {
                    count: calculateSelected(),
                  })}
                </span>
              </Fragment>,
            ],
          },
        }
      : {}),
  };
};

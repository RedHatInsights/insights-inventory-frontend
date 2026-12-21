import React from 'react';
import { act, renderHook } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { englishMessages } from '../../i18n/I18nProvider';
import { useStalenessFilter } from './useStalenessFilter';

const wrapper = ({ children }) =>
  React.createElement(
    IntlProvider,
    { locale: 'en', messages: englishMessages },
    children,
  );

describe('useStalenessFilter', () => {
  it('should create filter', () => {
    const { result } = renderHook(() => useStalenessFilter(), { wrapper });
    const [filter] = result.current;

    expect(filter).toMatchObject({
      label: 'Status',
      value: 'stale-status',
      type: 'checkbox',
    });
    expect(filter.filterValues.value.length).toBe(0);
    expect(filter.filterValues.items).toEqual([
      { label: 'Fresh', value: 'fresh' },
      { label: 'Stale', value: 'stale' },
      { label: 'Stale warning', value: 'stale_warning' },
    ]);
  });

  it('should create chip', () => {
    const { result } = renderHook(() => useStalenessFilter(), { wrapper });
    const [, , , setValue] = result.current;

    act(() => {
      setValue(['stale']);
    });
    const [filter, chip, value] = result.current;
    expect(value).toMatchObject(['stale']);
    expect(filter.filterValues.value.length).toBe(1);
    expect(chip).toMatchObject([
      {
        category: 'Status',
        chips: [{ name: 'Stale', value: 'stale' }],
        type: 'staleness',
      },
    ]);
  });
});

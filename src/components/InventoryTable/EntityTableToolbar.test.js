import '@testing-library/jest-dom';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import debounce from 'lodash/debounce';
import React from 'react';
import configureStore from 'redux-mock-store';
import { createPromise as promiseMiddleware } from 'redux-promise-middleware';
import { availableVersions } from '../../Utilities/__mocks__/OperatingSystemFilterHelpers.fixtures';
import { mock } from '../../__mocks__/hostApi';
import useFetchBatched from '../../Utilities/hooks/useFetchBatched';
import useFetchOperatingSystems from '../../Utilities/hooks/useFetchOperatingSystems';
import { buildOperatingSystems } from '../../__factories__/operatingSystems';
import { useAxiosWithPlatformInterceptors } from '@redhat-cloud-services/frontend-components-utilities/interceptors';
import { TestWrapper } from '../../Utilities/TestingUtilities';
import {
  decorateEnglishMessages,
  englishMessages,
} from '../../i18n/I18nProvider';

import EntityTableToolbar from './EntityTableToolbar';
import TitleColumn from './TitleColumn';

jest.mock('lodash/debounce');
jest.mock('../../Utilities/useFeatureFlag');

jest.mock('../../Utilities/constants', () => ({
  ...jest.requireActual('../../Utilities/constants'),
  lastSeenFilterItems: jest.fn().mockReturnValue([]),
}));

jest.mock('../../Utilities/hooks/useFetchOperatingSystems');
jest.mock('../../Utilities/hooks/useFetchBatched');

jest.mock('@redhat-cloud-services/frontend-components-utilities/interceptors');

const syncDebounce = (fn) => {
  const wrapped = (...args) => fn(...args);
  wrapped.cancel = jest.fn();
  wrapped.flush = jest.fn();
  return wrapped;
};

const expectDefaultFiltersVisible = async () => {
  const DEFAULT_FILTERS = [
    'Name',
    'Status',
    'Operating system',
    'Data collector',
    'Last seen',
  ];

  await userEvent.click(
    screen.getByRole('button', {
      name: /conditional filter toggle/i,
    }),
  );
  DEFAULT_FILTERS.forEach((filterName) =>
    expect(screen.getByRole('menuitem', { name: filterName })).toBeVisible(),
  );
};

const expectPagerDisabled = (perPageEnabled = true) => {
  expect(
    screen.getByRole('navigation', {
      name: /pagination/i,
    }),
  ).toBeVisible();
  if (perPageEnabled) {
    expect(
      screen.getByRole('button', {
        name: /items per page/i,
      }),
    ).toBeEnabled();
  } else {
    expect(
      screen.getByRole('button', {
        name: /items per page/i,
      }),
    ).toBeDisabled();
  }
  expect(
    screen.getByRole('button', {
      name: /go to previous page/i,
    }),
  ).toBeDisabled();
  expect(
    screen.getByRole('button', {
      name: /go to next page/i,
    }),
  ).toBeDisabled();
};

describe('EntityTableToolbar', () => {
  let initialState;
  let stateWithActiveFilter;
  let mockStore;
  let onRefreshData;
  const operatingSystems = [
    ...buildOperatingSystems(10, { osName: 'RHEL', major: 8 }),
    ...buildOperatingSystems(5, { osName: 'RHEL', major: 9 }),
    ...buildOperatingSystems(20, { osName: 'CentOS', major: 7 }),
    ...buildOperatingSystems(20, { osName: 'CentOS Linux', major: 7 }),
  ];

  beforeEach(() => {
    mock.onGet().reply(200, { results: [] });
    onRefreshData = jest.fn();
    debounce.mockImplementation(jest.requireActual('lodash/debounce'));
    mockStore = configureStore([promiseMiddleware()]);
    initialState = {
      entities: {
        activeFilters: [{}],
        loaded: true,
        rows: [
          {
            id: 'testing-id',
            one: 'data',
          },
        ],
        columns: [
          {
            key: 'one',
            title: 'One',
            renderFunc: (display_name, id, item, props) => (
              <TitleColumn {...{ ...props, id, item }}>
                {display_name}
              </TitleColumn>
            ),
          },
        ],
        page: 1,
        perPage: 50,
        total: 1,
        allTags: [
          {
            name: 'something',
            tags: [
              {
                count: 5,
                tag: {
                  namespace: 'something',
                  key: 'some key',
                  value: 'some value',
                },
              },
              {
                count: 2,
                tag: {
                  namespace: 'something',
                  key: 'some key',
                  value: null,
                },
              },
            ],
          },
          {
            name: 'null',
            tags: [
              {
                count: 2,
                tag: {
                  namespace: null,
                  key: 'some key',
                  value: null,
                },
              },
            ],
          },
        ],
        operatingSystems: availableVersions,
        operatingSystemsLoaded: true,
      },
    };
    stateWithActiveFilter = {
      entities: {
        ...initialState.entities,
        loaded: true,
        activeFilters: [{ value: 'hostname_or_id', filter: 'test' }],
      },
    };

    useFetchBatched.mockReturnValue({
      fetchBatched: () =>
        new Promise((resolve) => resolve([{ results: [{ name: 'group-1' }] }])),
    });

    useFetchOperatingSystems.mockReturnValue({
      operatingSystems,
      operatingSystemsLoaded: true,
    });
  });

  describe('DOM', () => {
    it('should render correctly - not loaded', async () => {
      const store = mockStore({
        entities: {
          loaded: false,
        },
      });
      render(
        <TestWrapper store={store}>
          <EntityTableToolbar onRefreshData={onRefreshData} loaded={false} />
        </TestWrapper>,
      );

      await expectDefaultFiltersVisible();
      expect(
        screen.getByRole('textbox', {
          name: 'text input',
        }),
      ).toBeVisible();
      expect(
        screen.queryByRole('navigation', {
          name: /pagination/i,
        }),
      ).not.toBeInTheDocument();
    });

    it('should render correctly - loaded', async () => {
      const store = mockStore(initialState);
      render(
        <TestWrapper store={store}>
          <EntityTableToolbar onRefreshData={onRefreshData} loaded total={1} />
        </TestWrapper>,
      );

      await expectDefaultFiltersVisible();
      expect(
        screen.getByRole('textbox', {
          name: 'text input',
        }),
      ).toBeVisible();
      expectPagerDisabled();
    });

    it('should render correctly - with tags', async () => {
      const store = mockStore(initialState);
      render(
        <TestWrapper store={store}>
          <EntityTableToolbar
            showTags
            onRefreshData={onRefreshData}
            loaded
            total={1}
          />
        </TestWrapper>,
      );
      await expectDefaultFiltersVisible();
      expect(
        screen.getByRole('menuitem', {
          name: /tags/i,
        }),
      ).toBeVisible();
    });

    it('should render correctly - with no access', () => {
      const store = mockStore(initialState);
      render(
        <TestWrapper store={store}>
          <EntityTableToolbar
            hasAccess={false}
            onRefreshData={onRefreshData}
            loaded
          />
        </TestWrapper>,
      );

      expect(
        screen.getByRole('button', {
          name: /conditional filter/i,
        }),
      ).toBeDisabled();
      expect(
        screen.getByRole('textbox', {
          name: /text input/i,
        }),
      ).toBeDisabled();
      expectPagerDisabled(false);
    });

    it('should render correctly - with items', () => {
      const store = mockStore(initialState);
      render(
        <TestWrapper store={store}>
          <EntityTableToolbar
            hasItems
            onRefreshData={onRefreshData}
            loaded
            total={1}
          />
        </TestWrapper>,
      );

      expect(
        screen.queryByRole('textbox', {
          name: 'text input',
        }),
      ).not.toBeInTheDocument();
      expect(
        screen.getByRole('button', {
          name: /items per page/i,
        }),
      ).toBeEnabled();
    });

    it('should render correctly - with custom filters', async () => {
      const store = mockStore(initialState);
      render(
        <TestWrapper store={store}>
          <EntityTableToolbar
            onRefreshData={onRefreshData}
            loaded
            filterConfig={{
              items: [{ label: 'Filter by text', type: 'custom' }],
            }}
            total={1}
          />
        </TestWrapper>,
      );

      await expectDefaultFiltersVisible();
      expect(
        screen.getByRole('button', {
          name: /conditional filter/i,
        }),
      ).toHaveTextContent('Name');
      expect(
        screen.getByRole('menuitem', {
          name: /filter by text/i,
        }),
      ).toBeVisible();
    });

    it('should render correctly - with custom activeFilters', () => {
      const store = mockStore(initialState);
      render(
        <TestWrapper store={store}>
          <EntityTableToolbar
            onRefreshData={onRefreshData}
            loaded
            activeFiltersConfig={{
              filters: [
                {
                  category: 'Some',
                  chips: [
                    {
                      name: 'something',
                    },
                    {
                      name: 'something 2',
                    },
                  ],
                },
              ],
            }}
            showTags
            total={1}
          />
        </TestWrapper>,
      );

      const category = screen.getByRole('list', { name: 'Some' });
      expect(category).toBeVisible();
      expect(category).toContainElement(screen.getByText('something'));
      expect(category).toContainElement(screen.getByText('something 2'));
    });

    it('should render correctly - with default filters', () => {
      const store = mockStore({
        entities: {
          ...initialState.entities,
          activeFilters: [{ staleFilter: ['fresh'] }],
        },
      });
      render(
        <TestWrapper store={store}>
          <EntityTableToolbar onRefreshData={onRefreshData} loaded total={1} />
        </TestWrapper>,
      );

      const category = screen.getByRole('list', { name: 'Status' });
      expect(category).toBeVisible();
      expect(category).toContainElement(screen.getByText('Fresh'));
    });

    it('should render correctly - with default tag filter', () => {
      const store = mockStore({
        entities: {
          ...initialState.entities,
          activeFilters: [
            {
              tagFilters: [
                {
                  type: 'tags',
                  key: 'something',
                  category: 'something',
                  values: [
                    {
                      key: 'some key',
                      group: {
                        label: 'Some tag',
                      },
                      value: 'some value',
                    },
                  ],
                },
              ],
            },
          ],
        },
      });
      render(
        <TestWrapper store={store}>
          <EntityTableToolbar
            onRefreshData={onRefreshData}
            loaded
            showTags
            total={1}
          />
        </TestWrapper>,
      );

      const category = screen.getByRole('list', { name: 'something' });
      expect(category).toBeVisible();
      expect(category).toContainElement(
        // TODO: fix improper store mocking
        screen.getByText(/undefined=some value/i),
      );
    });

    it('should render correctly - with disabled default tag filter', () => {
      const store = mockStore({
        entities: {
          ...initialState.entities,
          activeFilters: [
            {
              tagFilters: [
                {
                  type: 'tags',
                  key: 'something',
                  category: 'something',
                  values: [
                    {
                      key: 'some key',
                      group: {
                        label: 'Some tag',
                      },
                      value: 'some value',
                    },
                  ],
                },
              ],
            },
          ],
        },
      });
      render(
        <TestWrapper store={store}>
          <EntityTableToolbar onRefreshData={onRefreshData} loaded total={1} />
        </TestWrapper>,
      );

      const category = screen.queryByRole('list', { name: 'something' });
      expect(category).not.toBeInTheDocument();
      expect(
        // TODO: fix improper store mocking
        screen.queryByText(/undefined=some value/i),
      ).not.toBeInTheDocument();
    });

    it('should render correctly - with children', () => {
      const store = mockStore(initialState);
      render(
        <TestWrapper store={store}>
          <EntityTableToolbar onRefreshData={onRefreshData} loaded total={1}>
            <div>something</div>
          </EntityTableToolbar>
        </TestWrapper>,
      );

      expect(screen.getByText(/something/i)).toBeVisible();
    });

    it('should render correctly', () => {
      const store = mockStore(initialState);
      render(
        <TestWrapper store={store}>
          <EntityTableToolbar
            page={1}
            total={500}
            perPage={50}
            onRefreshData={onRefreshData}
            loaded
          />
        </TestWrapper>,
      );

      const button = screen.getByRole('button', {
        name: /items per page/i,
      });

      expect(within(button).getByText(/1 \- 50/i)).toBeVisible();
      expect(within(button).getByText(/500/i)).toBeVisible();
    });

    it('should render correctly - with customFilters', () => {
      const store = mockStore(initialState);
      render(
        <TestWrapper store={store}>
          <EntityTableToolbar
            onRefreshData={onRefreshData}
            loaded
            customFilters={{
              filters: [
                {
                  staleFilter: ['fresh'],
                },
              ],
            }}
            showTags
          />
        </TestWrapper>,
      );

      const category = screen.getByRole('list', { name: 'Status' });
      expect(category).toBeVisible();
      expect(category).toContainElement(screen.getByText('Fresh'));
      expect(
        screen.getByRole('button', {
          name: /close fresh/i,
        }),
      ).toBeVisible();
      expect(
        screen.getByRole('button', {
          name: /clear filters/i,
        }),
      ).toBeVisible();
    });
  });

  describe('API', () => {
    describe('pagination', () => {
      it('should set page ', async () => {
        const store = mockStore(initialState);
        render(
          <TestWrapper store={store}>
            <EntityTableToolbar
              page={1}
              total={500}
              perPage={50}
              onRefreshData={onRefreshData}
              loaded
            />
          </TestWrapper>,
        );

        await userEvent.click(
          screen.getByRole('button', {
            name: /go to next page/i,
          }),
        );

        expect(onRefreshData).toHaveBeenCalledWith({ page: 2 });
      });

      it('localizes the range and page-size options in i18n QA mode', async () => {
        const store = mockStore(initialState);
        render(
          <TestWrapper
            store={store}
            messages={decorateEnglishMessages(englishMessages)}
          >
            <EntityTableToolbar
              page={1}
              total={500}
              perPage={50}
              onRefreshData={onRefreshData}
              loaded
            />
          </TestWrapper>,
        );

        await userEvent.click(
          screen.getByRole('button', {
            name: '@@@ Items per page @@@',
          }),
        );
        expect(document.body).toHaveTextContent('@@@ of @@@');
        await userEvent.click(
          screen.getByRole('menuitem', {
            name: '10 @@@ per page @@@',
          }),
        );
        expect(onRefreshData).toHaveBeenCalledWith({ page: 1, per_page: 10 });
      });
    });

    describe('delete filter', () => {
      it('should dispatch action on delete filter', async () => {
        debounce.mockImplementation(syncDebounce);

        const store = mockStore(stateWithActiveFilter);
        render(
          <TestWrapper store={store}>
            <EntityTableToolbar
              page={1}
              total={500}
              perPage={50}
              onRefreshData={onRefreshData}
              loaded
            />
          </TestWrapper>,
        );
        onRefreshData.mockClear();

        await userEvent.click(
          screen.getByRole('button', {
            name: /close test/i,
          }),
        );
        expect(onRefreshData).toHaveBeenCalledWith({
          filters: [{ filter: '', value: 'hostname_or_id' }],
          page: 1,
          perPage: 50,
          options: {
            axios: undefined,
          },
        });
      });

      it('should remove textual filter', async () => {
        debounce.mockImplementation(syncDebounce);
        onRefreshData.mockClear();
        const store = mockStore({
          entities: {
            ...initialState.entities,
            loaded: true,
            activeFilters: [{ value: 'hostname_or_id', filter: 'test' }],
          },
        });
        render(
          <TestWrapper store={store}>
            <EntityTableToolbar
              page={1}
              total={500}
              perPage={50}
              onRefreshData={onRefreshData}
              loaded
            />
          </TestWrapper>,
        );

        await userEvent.click(
          screen.getByRole('button', {
            name: /close test/i,
          }),
        );

        expect(onRefreshData).toHaveBeenCalledWith({
          filters: [
            { filter: '', value: 'hostname_or_id' },
            { staleFilter: [] },
          ],
          page: 1,
          perPage: 50,
          options: {
            axios: undefined,
          },
        });
      });
      it('should remove tag filter', async () => {
        debounce.mockImplementation(syncDebounce);
        onRefreshData.mockClear();
        const store = mockStore({
          entities: {
            ...initialState.entities,
            activeFilters: [
              {
                tagFilters: [
                  {
                    type: 'tags',
                    key: 'something',
                    category: 'something',
                    values: [
                      {
                        key: 'some key',
                        group: {
                          label: 'Some tag',
                        },
                        value: 'some value',
                      },
                    ],
                  },
                ],
              },
            ],
          },
        });
        render(
          <TestWrapper store={store}>
            <EntityTableToolbar
              page={1}
              total={500}
              perPage={50}
              showTags
              onRefreshData={onRefreshData}
              loaded
            />
          </TestWrapper>,
        );

        // TODO: fix improper store mocking
        await userEvent.click(
          screen.getByRole('button', {
            name: /close undefined=some value/i,
          }),
        );
        expect(onRefreshData).toHaveBeenCalledWith({
          filters: [{ tagFilters: [] }],
          page: 1,
          perPage: 50,
          options: {
            axios: undefined,
          },
        });
      });

      it('should dispatch action on delete all filters', async () => {
        const store = mockStore(stateWithActiveFilter);
        render(
          <TestWrapper store={store}>
            <EntityTableToolbar
              page={1}
              total={500}
              perPage={50}
              onRefreshData={onRefreshData}
              loaded
            />
          </TestWrapper>,
        );

        await userEvent.click(
          screen.getByRole('button', {
            name: /clear filters/i,
          }),
        );
        const actions = store.getActions();
        expect(actions).toContainEqual(
          expect.objectContaining({ type: 'CLEAR_FILTERS' }),
        );
        expect(onRefreshData).toHaveBeenCalledWith({
          filters: [],
          page: 1,
          options: {
            axios: undefined,
          },
        });
      });

      it('should call function on delete filter', async () => {
        const onDelete = jest.fn();
        const store = mockStore(stateWithActiveFilter);
        render(
          <TestWrapper store={store}>
            <EntityTableToolbar
              page={1}
              total={500}
              perPage={50}
              activeFiltersConfig={{
                onDelete,
              }}
              onRefreshData={onRefreshData}
              loaded
            />
          </TestWrapper>,
        );

        await userEvent.click(
          screen.getByRole('button', {
            name: /close test/i,
          }),
        );
        expect(onDelete).toHaveBeenCalled();
      });
    });

    it('trim leading/trailling whitespace ', async () => {
      debounce.mockImplementation(syncDebounce);
      const store = mockStore(initialState);
      render(
        <TestWrapper store={store}>
          <EntityTableToolbar
            hideFilters={{ all: true, name: false, group: true }}
            page={1}
            total={500}
            perPage={50}
            onRefreshData={onRefreshData}
            loaded
          />
        </TestWrapper>,
      );

      await userEvent.type(
        screen.getByRole('textbox', {
          name: /text input/i,
        }),
        '   some-value   ',
      );
      const state = store.getState();
      expect(state.entities.activeFilters).toMatchObject([
        {},
        { filter: 'some-value', value: 'hostname_or_id' },
      ]);
    });

    it('debounces name filter refresh to a single onRefreshData call while typing', async () => {
      jest.useFakeTimers();

      try {
        const store = mockStore(initialState);
        render(
          <TestWrapper store={store}>
            <EntityTableToolbar
              hideFilters={{ all: true, name: false, group: true }}
              page={1}
              total={500}
              perPage={50}
              onRefreshData={onRefreshData}
              loaded
            />
          </TestWrapper>,
        );

        await act(async () => {
          jest.advanceTimersByTime(800);
        });
        onRefreshData.mockClear();

        const nameInput = screen.getByRole('textbox', {
          name: /text input/i,
        });

        fireEvent.input(nameInput, { target: { value: 'a' } });
        fireEvent.input(nameInput, { target: { value: 'ab' } });
        fireEvent.input(nameInput, { target: { value: 'abc' } });

        expect(onRefreshData).not.toHaveBeenCalled();

        await act(async () => {
          jest.advanceTimersByTime(800);
        });

        expect(onRefreshData).toHaveBeenCalledTimes(1);
        expect(onRefreshData).toHaveBeenCalledWith(
          expect.objectContaining({
            page: 1,
            perPage: 50,
            filters: expect.arrayContaining([
              expect.objectContaining({
                value: 'hostname_or_id',
                filter: 'abc',
              }),
            ]),
            options: {
              axios: undefined,
            },
          }),
        );
      } finally {
        jest.useRealTimers();
      }
    });

    it('debounces tag filter search to a single fetchAllTags call while typing', async () => {
      jest.useFakeTimers();
      const getTags = jest.fn().mockResolvedValue({
        results: [],
        total: 0,
        page: 1,
        per_page: 10,
      });

      try {
        const store = mockStore({
          entities: {
            ...initialState.entities,
            allTagsLoaded: true,
          },
        });
        render(
          <TestWrapper store={store}>
            <EntityTableToolbar
              showTags
              getTags={getTags}
              hideFilters={{ all: true, tags: false }}
              page={1}
              total={500}
              perPage={50}
              onRefreshData={onRefreshData}
              loaded
            />
          </TestWrapper>,
        );

        await act(async () => {
          jest.advanceTimersByTime(800);
        });
        getTags.mockClear();

        const tagsSearchInput = screen.getByPlaceholderText('Filter by tags');

        fireEvent.change(tagsSearchInput, { target: { value: 'a' } });
        fireEvent.change(tagsSearchInput, { target: { value: 'ab' } });
        fireEvent.change(tagsSearchInput, { target: { value: 'abc' } });

        expect(getTags).not.toHaveBeenCalled();

        await act(async () => {
          jest.advanceTimersByTime(800);
        });

        expect(getTags).toHaveBeenCalledTimes(1);
        expect(getTags).toHaveBeenCalledWith('abc', {});
      } finally {
        jest.useRealTimers();
      }
    });
  });

  describe('customization with activeFilterConfig', () => {
    it('renders custom deleteTitle when provided', () => {
      const onDelete = jest.fn();
      const store = mockStore(stateWithActiveFilter);
      render(
        <TestWrapper store={store}>
          <EntityTableToolbar
            page={1}
            total={500}
            perPage={50}
            activeFiltersConfig={{
              onDelete,
              deleteTitle: 'Test Reset Filters',
            }}
            onRefreshData={onRefreshData}
            loaded
          />
        </TestWrapper>,
      );

      expect(
        screen.getByRole('button', {
          name: /test reset filters/i,
        }),
      ).toBeVisible();
      expect(
        screen.queryByRole('button', {
          name: /clear filters/i,
        }),
      ).not.toBeInTheDocument();
    });
  });

  describe('system update method filter', () => {
    it('should hide the filter when flag is disabled', async () => {
      const store = mockStore(initialState);
      render(
        <TestWrapper store={store}>
          <EntityTableToolbar onRefreshData={onRefreshData} loaded />
        </TestWrapper>,
      );

      await userEvent.click(
        screen.getByRole('button', {
          name: /conditional filter/i,
        }),
      );
      expect(
        screen.queryByRole('menuitem', {
          name: /system update method/i,
        }),
      ).not.toBeInTheDocument();
    });
  });

  describe('export', () => {
    it('it should not override a passed in exportConfig', async () => {
      const store = mockStore({
        entities: {
          ...initialState.entities,
          activeFilters: [],
        },
      });
      const onSelectMock = jest.fn(async () => {});

      render(
        <TestWrapper store={store}>
          <EntityTableToolbar
            onRefreshData={onRefreshData}
            loaded
            enableExport
            exportConfig={{
              onSelect: onSelectMock,
            }}
          />
        </TestWrapper>,
      );

      await userEvent.click(
        screen.getByRole('button', {
          name: 'Export',
        }),
      );

      await userEvent.click(
        screen.queryByRole('menuitem', {
          name: 'Export to JSON',
        }),
      );

      expect(onSelectMock).toHaveBeenCalled();
    });

    it('should call the exports API', async () => {
      const store = mockStore({
        entities: {
          ...initialState.entities,
          activeFilters: [],
        },
      });
      const axiosPostMock = jest.fn(async () => {});

      useAxiosWithPlatformInterceptors.mockImplementation(() => ({
        post: axiosPostMock,
      }));

      render(
        <TestWrapper store={store}>
          <EntityTableToolbar
            onRefreshData={onRefreshData}
            loaded
            enableExport
          />
        </TestWrapper>,
      );

      await userEvent.click(
        screen.getByRole('button', {
          name: 'Export',
        }),
      );

      await userEvent.click(
        screen.queryByRole('menuitem', {
          name: 'Export all systems to CSV',
        }),
      );

      expect(axiosPostMock).toHaveBeenCalled();
    });
  });
});

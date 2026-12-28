import '@testing-library/jest-dom';
import { act, fireEvent, screen } from '@testing-library/react';
import { renderWithIntl as render } from './IntlTestingUtilities';
import userEvent from '@testing-library/user-event';
import debounce from 'lodash/debounce';
import React from 'react';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import { createPromise as promiseMiddleware } from 'redux-promise-middleware';
import * as hostInventoryApi from '../api/hostInventoryApi';
import TagsModal from './TagsModal';

jest.mock('lodash/debounce');
jest.mock('../api/hostInventoryApi');

describe('TagsModal', () => {
  let initialState;
  let mockStore;
  beforeEach(() => {
    debounce.mockImplementation(jest.requireActual('lodash/debounce'));
    mockStore = configureStore([promiseMiddleware()]);
    initialState = {
      entities: {
        showTagDialog: true,
        tagModalLoaded: true,
      },
    };
  });
  describe('DOM', () => {
    it('should render loading state correctly', () => {
      const store = mockStore({
        entities: {
          showTagDialog: true,
          tagModalLoaded: false,
          activeSystemTag: {
            tagsLoaded: false,
          },
        },
      });
      render(
        <Provider store={store}>
          <TagsModal />
        </Provider>,
      );

      expect(screen.getAllByRole('row')).toHaveLength(6); // including header
      expect(screen.getByLabelText('Loading')).toBeVisible();
      expect(screen.getAllByRole('columnheader')).toHaveLength(3);
    });

    it('should render activeSystemTag', () => {
      const store = mockStore({
        entities: {
          ...initialState.entities,
          activeSystemTag: {
            tags: [
              {
                key: 'some',
                value: 'test',
                namespace: 'something',
              },
            ],
            tagsLoaded: true,
            tagsCount: 50,
            page: 1,
            perPage: 10,
          },
        },
      });
      render(
        <Provider store={store}>
          <TagsModal />
        </Provider>,
      );

      expect(
        screen.getByRole('columnheader', {
          name: /name/i,
        }),
      ).toBeVisible();
      expect(
        screen.getByRole('columnheader', {
          name: /value/i,
        }),
      ).toBeVisible();
      expect(
        screen.getByRole('columnheader', {
          name: /tag source/i,
        }),
      ).toBeVisible();

      expect(screen.getAllByRole('cell')).toHaveLength(3);
      screen
        .getAllByRole('cell')
        .forEach((cell, index) =>
          expect(cell).toHaveTextContent(['some', 'test', 'something'][index]),
        );
    });

    it('should render all tags', () => {
      const store = mockStore({
        entities: {
          ...initialState.entities,
          allTagsLoaded: true,
          allTagsTotal: 50,
          allTagsPagination: {
            page: 1,
            perPage: 10,
          },
          allTags: [
            {
              tags: [
                {
                  tag: {
                    key: 'some',
                    value: 'test',
                    namespace: 'something',
                  },
                },
              ],
            },
          ],
        },
      });
      render(
        <Provider store={store}>
          <TagsModal store={store} />
        </Provider>,
      );

      expect(screen.getByText(/all tags in inventory \(50\)/i)).toBeVisible();
      expect(
        screen.getByRole('button', {
          name: /apply tags/i,
        }),
      ).toBeDisabled();
      expect(
        screen.getByRole('button', {
          name: /cancel/i,
        }),
      ).toBeEnabled();
    });
  });

  describe('API', () => {
    beforeEach(() => {
      hostInventoryApi.getTags = jest.fn().mockResolvedValue({
        data: {
          results: [],
          total: 0,
          page: 1,
          per_page: 10,
        },
      });
      hostInventoryApi.getHostTags = jest.fn().mockResolvedValue({
        data: {
          results: [],
          total: 0,
          page: 1,
          per_page: 10,
        },
      });
    });

    it('should call onApply select correct tag', async () => {
      const onApply = jest.fn();
      const store = mockStore({
        entities: {
          ...initialState.entities,
          allTagsLoaded: true,
          allTagsTotal: 50,
          allTagsPagination: {
            page: 1,
            perPage: 10,
          },
          allTags: [
            {
              tags: [
                {
                  tag: {
                    key: 'some',
                    value: 'test',
                    namespace: 'something',
                  },
                },
              ],
            },
          ],
        },
      });
      render(
        <Provider store={store}>
          <TagsModal onApply={onApply} />
        </Provider>,
      );

      await userEvent.click(
        screen.getByRole('checkbox', {
          name: /select row 0/i,
        }),
      );
      await userEvent.click(
        screen.getByRole('button', {
          name: /apply tags/i,
        }),
      );
      expect(onApply).toHaveBeenCalledTimes(1);
    });

    it('should toggle modal', async () => {
      const store = mockStore({
        entities: {
          ...initialState.entities,
          allTagsLoaded: true,
          allTagsTotal: 50,
          allTagsPagination: {
            page: 1,
            perPage: 10,
          },
          allTags: [
            {
              tags: [
                {
                  tag: {
                    key: 'some',
                    value: 'test',
                    namespace: 'something',
                  },
                },
              ],
            },
          ],
        },
      });
      render(
        <Provider store={store}>
          <TagsModal />
        </Provider>,
      );

      await userEvent.click(
        screen.getByRole('button', {
          name: /close/i,
        }),
      );
      const actions = store.getActions();
      // Open: ALL_TAGS_PENDING, ALL_TAGS_FULFILLED; close: restore dropdown tags then hide modal
      expect(actions[0]).toMatchObject({
        type: 'ALL_TAGS_PENDING',
      });
      expect(actions[1]).toMatchObject({
        type: 'ALL_TAGS_FULFILLED',
      });
      expect(actions[2]).toMatchObject({
        type: 'ALL_TAGS_PENDING',
      });
      expect(actions[3]).toMatchObject({
        payload: { isOpen: false },
        type: 'TOGGLE_TAG_MODAL',
      });
      expect(actions[4]).toMatchObject({
        type: 'ALL_TAGS_FULFILLED',
      });
    });

    it('should fetch additional tags when all tags shown', async () => {
      const store = mockStore({
        entities: {
          ...initialState.entities,
          allTagsLoaded: true,
          allTagsTotal: 50,
          allTagsPagination: {
            page: 1,
            perPage: 10,
          },
          allTags: [
            {
              tags: [
                {
                  tag: {
                    key: 'some',
                    value: 'test',
                    namespace: 'something',
                  },
                },
              ],
            },
          ],
        },
      });
      render(
        <Provider store={store}>
          <TagsModal />
        </Provider>,
      );

      expect(
        screen.getAllByRole('button', { name: /go to next page/i }),
      ).toHaveLength(2);
      await userEvent.click(
        screen.getAllByRole('button', { name: /go to next page/i })[0],
      );
      const actions = store.getActions();
      expect(actions[0]).toMatchObject({ type: 'ALL_TAGS_PENDING' });
    });

    it('requests page 1 when the in-modal tag search filter changes', async () => {
      jest.useFakeTimers();
      const tagListResponse = {
        results: [],
        total: 0,
        page: 1,
        per_page: 10,
      };
      const getTags = jest.fn().mockResolvedValue(tagListResponse);
      const store = mockStore({
        entities: {
          ...initialState.entities,
          allTagsLoaded: true,
          allTagsTotal: 50,
          allTagsPagination: {
            page: 4,
            perPage: 10,
          },
          allTags: [
            {
              tags: [
                {
                  tag: {
                    key: 'some',
                    value: 'test',
                    namespace: 'something',
                  },
                },
              ],
            },
          ],
        },
      });

      try {
        render(
          <Provider store={store}>
            <TagsModal getTags={getTags} />
          </Provider>,
        );

        getTags.mockClear();

        const filterInput = screen.getByPlaceholderText('Filter tags');
        fireEvent.change(filterInput, { target: { value: 'prod' } });

        await act(async () => {
          jest.advanceTimersByTime(800);
        });

        expect(getTags).toHaveBeenCalledTimes(1);
        expect(getTags).toHaveBeenCalledWith(
          'prod',
          expect.objectContaining({ page: 1, perPage: 10 }),
        );
      } finally {
        jest.useRealTimers();
      }
    });
  });
});

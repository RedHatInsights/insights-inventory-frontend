import React from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { IntlProvider } from 'react-intl';
import configureStore from 'redux-mock-store';
import promiseMiddleware from 'redux-promise-middleware';
import {
  biosTest,
  configTest,
  infraTest,
  osTest,
  testProperties,
} from '../../__mocks__/selectors';
import Details from './Details';

import '@testing-library/jest-dom';
import { render as rtlRender, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { englishMessages } from '../../i18n/catalog';

const render = (ui, options) =>
  rtlRender(
    <IntlProvider locale="en" defaultLocale="en" messages={englishMessages}>
      {ui}
    </IntlProvider>,
    options,
  );

jest.mock(
  '@redhat-cloud-services/frontend-components-utilities/RBACHook',
  () => ({
    esModule: true,
    usePermissionsWithContext: () => ({ hasAccess: true }),
  }),
);

const expectCardsToExist = (
  titles = [
    'Hardware properties',
    'Operating system',
    'Network interfaces',
    'BIOS',
    'Configuration',
  ],
) => {
  titles.forEach((title) => {
    expect(screen.getByText(title)).toBeVisible();
  });
};

describe('Details', () => {
  let initialState;
  let mockStore;
  let entity = {
    id: 'test-id',
    per_reporter_staleness: {},
  };

  beforeEach(() => {
    mockStore = configureStore([promiseMiddleware]);
    initialState = {
      systemProfileStore: {
        systemProfile: {
          loaded: true,
          ...infraTest,
          ...osTest,
          ...biosTest,
          ...configTest,
          ...testProperties,
          network: {
            ipv4: ['1', '2'],
            ipv6: ['6', '3'],
            interfaces: [
              {
                mac_address: '0:0:0',
                mtu: 150,
                name: 'some name',
                state: 'UP',
                type: 'some type',
              },
              {
                mac_address: '1:0:0',
                mtu: 1150,
                name: 'asome name',
                state: 'UP',
                type: 'asome type',
              },
            ],
          },
        },
      },
    };
  });

  it('should render correctly - no data', () => {
    const store = mockStore({ systemProfileStore: {}, entityDetails: {} });
    render(
      <MemoryRouter initialEntries={['/example']}>
        <Provider store={store}>
          <Details entity={entity} inventoryId={'test-id'} />
        </Provider>
      </MemoryRouter>,
    );

    expectCardsToExist();
    expect(screen.queryByText('Satellite')).not.toBeInTheDocument();
  });

  it('should render correctly', () => {
    const store = mockStore(initialState);
    const view = render(
      <MemoryRouter initialEntries={['/example']}>
        <Provider store={store}>
          <Details entity={entity} inventoryId={'test-id'} />
        </Provider>
      </MemoryRouter>,
    );

    expectCardsToExist();
    expect(screen.queryByText('Satellite')).not.toBeInTheDocument();
    expect(view.asFragment()).toMatchSnapshot();
  });

  it('should render Satellite card when satellite tags exist', () => {
    const store = mockStore(initialState);
    const entityWithTags = {
      ...entity,
      tags: [
        { namespace: 'satellite', key: 'activation_key', value: 'AK_RHEL9' },
        { namespace: 'satellite', key: 'organization', value: 'Acme' },
      ],
    };

    render(
      <MemoryRouter initialEntries={['/example']}>
        <Provider store={store}>
          <Details entity={entityWithTags} inventoryId={'test-id'} />
        </Provider>
      </MemoryRouter>,
    );

    expect(screen.getByText('Satellite')).toBeVisible();
    expect(screen.getByText('Activation key')).toBeVisible();
    expect(screen.getByRole('link', { name: 'AK_RHEL9' })).toHaveAttribute(
      'href',
      expect.stringContaining('/?tags=satellite/activation_key=AK_RHEL9'),
    );
  });

  describe('custom components', () => {
    const mapping = {
      OperatingSystemCardWrapper: 'Operating system',
      BiosCardWrapper: 'BIOS',
      NetworkInterfacesCardWrapper: 'Network interfaces',
      HardwarePropertiesCardWrapper: 'Hardware properties',
      ConfigurationCardWrapper: 'Configuration',
    };

    Object.entries(mapping).map(([wrapper, title]) => {
      it(`should not render ${title}`, () => {
        const store = mockStore(initialState);
        render(
          <MemoryRouter initialEntries={['/example']}>
            <Provider store={store}>
              <Details {...{ [wrapper]: false }} inventoryId={'test-id'} />
            </Provider>
          </MemoryRouter>,
        );

        expect(screen.queryByText(title)).not.toBeInTheDocument();
      });

      it(`should render custom ${title}`, () => {
        const store = mockStore(initialState);
        render(
          <MemoryRouter initialEntries={['/example']}>
            <Provider store={store}>
              <Details
                {...{ [wrapper]: () => <div>test</div> }}
                inventoryId={'test-id'}
              />
            </Provider>
          </MemoryRouter>,
        );

        expect(screen.queryByText(title)).not.toBeInTheDocument();
      });
    });
  });

  describe('API', () => {
    const entity = {
      id: 'test-id',
      per_reporter_staleness: {},
    };
    const fetchEntity = jest.fn();

    it('should get data from server', () => {
      const store = mockStore({
        systemProfileStore: {},
      });
      render(
        <MemoryRouter initialEntries={['/example']}>
          <Provider store={store}>
            <Details
              entity={entity}
              inventoryId={'test-id'}
              fetchEntity={fetchEntity}
            />
          </Provider>
        </MemoryRouter>,
      );

      expect(fetchEntity).toHaveBeenCalledWith('test-id');
    });

    it('should open modal with url', async () => {
      const store = mockStore(initialState);
      render(
        <MemoryRouter initialEntries={['/example/ipv4']}>
          <Provider store={store}>
            <Details entity={entity} inventoryId={'test-id'} />
          </Provider>
        </MemoryRouter>,
      );

      await waitFor(() => {
        screen.getByRole('dialog', {
          name: /ipv4/i,
        });
      });
    });

    it('should open modal by click', async () => {
      const store = mockStore(initialState);
      render(
        <MemoryRouter initialEntries={['/example']}>
          <Provider store={store}>
            <Details entity={entity} inventoryId={'test-id'} />
          </Provider>
        </MemoryRouter>,
      );

      await userEvent.click(screen.getAllByText('2 addresses')[0]);
      await waitFor(() => {
        screen.getByRole('dialog', {
          name: /ipv4/i,
        });
      });
    });

    it('should have Close button in modal that closes on click', async () => {
      const store = mockStore(initialState);
      render(
        <MemoryRouter initialEntries={['/example']}>
          <Provider store={store}>
            <Details entity={entity} inventoryId={'test-id'} />
          </Provider>
        </MemoryRouter>,
      );

      // Open modal
      await userEvent.click(screen.getAllByText('2 addresses')[0]);

      // Wait for modal and verify Close button exists
      await waitFor(() => {
        screen.getByRole('dialog', { name: /ipv4/i });
      });

      // Get all close buttons and find the primary one
      const buttons = screen.getAllByRole('button', { name: /close/i });
      const primaryCloseButton = buttons.find((button) =>
        button.classList.contains('pf-m-primary'),
      );

      expect(primaryCloseButton).toBeInTheDocument();
      expect(primaryCloseButton).toHaveClass('pf-m-primary');

      // Click Close button
      await userEvent.click(primaryCloseButton);

      // Modal should be closed
      await waitFor(() => {
        expect(
          screen.queryByRole('dialog', { name: /ipv4/i }),
        ).not.toBeInTheDocument();
      });
    });
  });
});

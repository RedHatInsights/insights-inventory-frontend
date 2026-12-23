import React, { useMemo } from 'react';
import PropTypes from 'prop-types';

import { Provider } from 'react-redux';
import { getStore, updateReducers } from './store';
import RegistryContext from './store/registeryContext';
import App from './App';
import Fallback from './components/SpinnerFallback';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import I18nProvider from './i18n/I18nProvider';

const queryClient = new QueryClient();

const InventoryApp = ({ logger }) => {
  const registry = useMemo(() => {
    const store = logger ? getStore(logger) : getStore();
    return {
      register: (newReducers) =>
        store.replaceReducer(updateReducers(newReducers)),
      getStore: () => store,
    };
  }, [logger]);

  return (
    <I18nProvider>
      {registry ? (
        <RegistryContext.Provider
          value={{
            getRegistry: () => registry,
          }}
        >
          <Provider store={registry.getStore()}>
            <QueryClientProvider client={queryClient}>
              <App />
              <ReactQueryDevtools initialIsOpen={false} />
            </QueryClientProvider>
          </Provider>
        </RegistryContext.Provider>
      ) : (
        <Fallback />
      )}
    </I18nProvider>
  );
};

InventoryApp.propTypes = {
  logger: PropTypes.func,
};

export default InventoryApp;

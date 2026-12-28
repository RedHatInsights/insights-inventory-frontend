import React from 'react';
import { Provider } from 'react-redux';

import { init, RegistryContext } from './store';
import RegistrationApp from './RegistrationApp';
import I18nProvider from '../i18n/I18nProvider';

const RegistrationAppEntry = () => {
  const registry = init();

  return (
    <I18nProvider>
      <RegistryContext.Provider value={{ getRegistry: () => registry }}>
        <Provider store={registry.getStore()}>
          <RegistrationApp />
        </Provider>
      </RegistryContext.Provider>
    </I18nProvider>
  );
};

export default RegistrationAppEntry;

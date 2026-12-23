// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This iws a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })

import React from 'react';
import { IntlProvider } from 'react-intl';
import FlagProvider from '@unleash/proxy-client-react';
import { Provider } from 'react-redux';
import { getStore } from '../../src/store';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { mount } from 'cypress/react';
import { RBACProvider } from '@redhat-cloud-services/frontend-components/RBACProvider';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AccessCheck } from '@project-kessel/react-kessel-access-check';
import { KESSEL_API_PATH } from '../../src/constants';
import { englishMessages } from '../../src/i18n/catalog';

Cypress.Commands.add('mountWithContext', (Component, options = {}, props) => {
  const { path, routerProps = { initialEntries: ['/'] } } = options;

  const queryClient = new QueryClient();

  return mount(
    <IntlProvider locale="en" defaultLocale="en" messages={englishMessages}>
      <FlagProvider
        config={{
          url: 'http://localhost:8002/feature_flags',
          clientKey: 'abc',
          appName: 'abc',
        }}
      >
        <QueryClientProvider client={queryClient}>
          <Provider store={getStore()}>
            <AccessCheck.Provider
              baseUrl={
                typeof window !== 'undefined' ? window.location.origin : ''
              }
              apiPath={KESSEL_API_PATH}
            >
              <MemoryRouter {...routerProps}>
                <RBACProvider appName="inventory" checkResourceDefinitions>
                  {path ? (
                    <Routes>
                      <Route
                        path={options.path}
                        element={<Component {...props} />}
                      />
                    </Routes>
                  ) : (
                    <Component {...props} />
                  )}
                </RBACProvider>
              </MemoryRouter>
            </AccessCheck.Provider>
          </Provider>
        </QueryClientProvider>
      </FlagProvider>
    </IntlProvider>,
  );
});

// one of the fec dependencies talks to window.insights.chrome
Cypress.Commands.add(
  'mockWindowInsights',
  ({ userPermissions } = { userPermissions: ['*:*:*'] }) => {
    window.insights = {
      ...window.insights,
      chrome: {
        getUserPermissions: () => userPermissions,
        auth: {
          getUser: () => {
            return Promise.resolve({});
          },
        },
        getApp: () => 'inventory',
        getBundle: () => 'insights',
      },
    };
  },
);

Cypress.Commands.add(
  'shouldHaveAriaDisabled',
  { prevSubject: true },
  (subject) => cy.wrap(subject).should('have.attr', 'aria-disabled', 'true'),
);

Cypress.Commands.add(
  'shouldHaveAriaEnabled',
  { prevSubject: true },
  (subject) => {
    cy.wrap(subject).then(($el) => {
      // A button is considered enabled if it either doesn't have aria-disabled
      // or if aria-disabled is explicitly set to "false"
      const ariaDisabled = $el.attr('aria-disabled');
      expect(ariaDisabled).to.satisfy(
        (value) => value === undefined || value === 'false',
        'Button should be enabled (no aria-disabled or aria-disabled="false")',
      );
    });
  },
);

Cypress.Commands.add(
  'shouldNotHaveAriaDisabled',
  { prevSubject: true },
  (subject) => cy.wrap(subject).should('not.have.attr', 'aria-disabled'),
);

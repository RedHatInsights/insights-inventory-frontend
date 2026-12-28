import React, { type ReactNode } from 'react';
import {
  render,
  renderHook,
  type RenderHookOptions,
  type RenderOptions,
} from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { englishMessages } from '../i18n/catalog';

const withEnglishCatalog = (Wrapper?: RenderOptions['wrapper']) =>
  function EnglishCatalogWrapper({ children }: { children: ReactNode }) {
    return (
      <IntlProvider locale="en" defaultLocale="en" messages={englishMessages}>
        {Wrapper ? <Wrapper>{children}</Wrapper> : children}
      </IntlProvider>
    );
  };

export const renderWithIntl = (
  ui: React.ReactNode,
  { wrapper, ...options }: RenderOptions = {},
) => render(ui, { ...options, wrapper: withEnglishCatalog(wrapper) });

export const renderHookWithIntl = <Result, Props>(
  callback: (props: Props) => Result,
  { wrapper, ...options }: RenderHookOptions<Props> = {},
) => renderHook(callback, { ...options, wrapper: withEnglishCatalog(wrapper) });

import React, { useContext, type PropsWithChildren } from 'react';
import { IntlContext, RawIntlProvider } from 'react-intl';
import { englishIntl } from './englishIntl';

// Federated modules may be rendered by consumers without an Intl provider.
export const useInventoryIntl = () => useContext(IntlContext) ?? englishIntl;

export const InventoryIntlBoundary = ({ children }: PropsWithChildren) => {
  const intl = useInventoryIntl();
  return <RawIntlProvider value={intl}>{children}</RawIntlProvider>;
};

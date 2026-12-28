import { createIntl, createIntlCache } from 'react-intl';
import { englishMessages } from './catalog';

// English fallback for pure helpers used directly by legacy module consumers.
export const englishIntl = createIntl(
  { locale: 'en', defaultLocale: 'en', messages: englishMessages },
  createIntlCache(),
);

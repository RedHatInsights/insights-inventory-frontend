import englishCatalog from './messages/en.json';

export const englishMessages: Record<string, string> = Object.fromEntries(
  Object.entries(englishCatalog).map(([id, descriptor]) => [
    id,
    descriptor.defaultMessage,
  ]),
);

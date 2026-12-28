export const formatOptionLabel = (messages, intl, key, label) => {
  const message = messages.get(key);
  return message ? intl.formatMessage(message) : label;
};

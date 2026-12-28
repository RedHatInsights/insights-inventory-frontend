import validatorTypes from '@data-driven-forms/react-form-renderer/validator-types';

export const createNameValidator = (message) => ({
  type: validatorTypes.PATTERN,
  pattern: /^[A-Za-z0-9_\-\s]+[A-Za-z0-9_\-\s]*$/,
  message,
});

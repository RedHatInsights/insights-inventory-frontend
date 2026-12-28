import React from 'react';

export const INITIAL_PAGE = 1;

export const NO_HEADER = <></>;

// View name validation constants
export const VIEW_NAME_PATTERN = /^[a-zA-Z0-9 _.'-]+$/;
export const VIEW_NAME_ALPHANUMERIC_PATTERN = /.*[a-zA-Z0-9].*/;
export const MAX_VIEW_NAME_LENGTH = 255; // Backend enforced limit

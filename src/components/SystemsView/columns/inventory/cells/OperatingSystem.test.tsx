import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import React from 'react';
import OperatingSystem, { type OperatingSystemValue } from './OperatingSystem';
import { NOT_AVAILABLE } from '../../CellValue';
import { TestWrapper } from '../../../../../Utilities/TestingUtilities';
import {
  decorateEnglishMessages,
  englishMessages,
} from '../../../../../i18n/I18nProvider';

const renderOperatingSystem = (
  value: OperatingSystemValue | undefined,
  messages = englishMessages,
) =>
  render(
    <TestWrapper messages={messages}>
      <OperatingSystem value={value} />
    </TestWrapper>,
  );

const rhelOs: OperatingSystemValue = {
  name: 'RHEL',
  major: 8,
  minor: 10,
};

const centosOs: OperatingSystemValue = {
  name: 'CentOS Linux',
  major: 7,
  minor: 4,
};

describe('OperatingSystem cell', () => {
  it('decorates the OS accessible label in i18n QA mode', () => {
    renderOperatingSystem(rhelOs, decorateEnglishMessages(englishMessages));

    expect(
      screen.getByLabelText('@@@ Formatted OS version @@@'),
    ).toHaveTextContent('RHEL 8.10');
  });

  it('should show OS version for RHEL', () => {
    renderOperatingSystem(rhelOs);

    expect(screen.getByText('RHEL 8.10')).toBeInTheDocument();
  });

  it('should show OS version for CentOS Linux', () => {
    renderOperatingSystem(centosOs);

    expect(screen.getByText('CentOS Linux 7.4')).toBeInTheDocument();
  });

  it('should show OS name without version for other operating systems', () => {
    const centosStream: OperatingSystemValue = {
      name: 'CentOS Stream',
      major: 7,
      minor: 4,
    };

    renderOperatingSystem(centosStream);

    expect(screen.getByText('CentOS Stream')).toBeInTheDocument();
  });

  it(`should show ${NOT_AVAILABLE} when operating system data is missing`, () => {
    renderOperatingSystem(undefined);

    expect(screen.getByText(NOT_AVAILABLE)).toBeInTheDocument();
  });

  it('should show rhsm when name is missing', () => {
    renderOperatingSystem({ rhsm: '8.10' });

    expect(screen.getByText('8.10')).toBeInTheDocument();
  });
});

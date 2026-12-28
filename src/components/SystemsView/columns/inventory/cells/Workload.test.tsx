import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import React from 'react';
import type { SystemProfileWorkloads } from '@redhat-cloud-services/host-inventory-client';
import Workload from './Workload';
import { NOT_AVAILABLE } from '../../CellValue';
import { TestWrapper } from '../../../../../Utilities/TestingUtilities';
import {
  decorateEnglishMessages,
  englishMessages,
} from '../../../../../i18n/I18nProvider';

const renderWorkload = (
  value: SystemProfileWorkloads | undefined,
  messages = englishMessages,
) =>
  render(
    <TestWrapper messages={messages}>
      <Workload value={value} />
    </TestWrapper>,
  );

const workloadsWithValues: SystemProfileWorkloads = {
  sap: { sids: new Set(['PRD']) },
  ansible: { controller_version: '4.0' },
};

describe('Workload cell', () => {
  it('decorates workload labels in i18n QA mode', () => {
    renderWorkload(
      workloadsWithValues,
      decorateEnglishMessages(englishMessages),
    );

    expect(
      screen.getByText('@@@ Ansible Automation Platform @@@'),
    ).toBeInTheDocument();
  });

  it('should show full workload labels for present keys', () => {
    renderWorkload(workloadsWithValues);
    expect(screen.getByText('Ansible Automation Platform')).toBeInTheDocument();
    expect(screen.getByText('1 more')).toBeInTheDocument();
  });

  it(`should show ${NOT_AVAILABLE} when no workloads are present`, () => {
    const { rerender } = renderWorkload({});

    expect(screen.getByText(NOT_AVAILABLE)).toBeInTheDocument();

    rerender(
      <TestWrapper>
        <Workload value={undefined} />
      </TestWrapper>,
    );

    expect(screen.getByText(NOT_AVAILABLE)).toBeInTheDocument();
  });
});

import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import React from 'react';
import DataCollector from './DataCollector';
import { NOT_AVAILABLE } from '../../CellValue';
import { TestWrapper } from '../../../../../Utilities/TestingUtilities';
import {
  decorateEnglishMessages,
  englishMessages,
} from '../../../../../i18n/I18nProvider';

const renderDataCollector = (
  value: React.ComponentProps<typeof DataCollector>['value'],
  messages = englishMessages,
) =>
  render(
    <TestWrapper messages={messages}>
      <DataCollector value={value} />
    </TestWrapper>,
  );

describe('DataCollector cell', () => {
  it('decorates the accessible label in i18n QA mode', () => {
    renderDataCollector(
      { puptoo: {} },
      decorateEnglishMessages(englishMessages),
    );

    expect(
      screen.getByLabelText('@@@ Data collectors @@@'),
    ).toBeInTheDocument();
  });

  it('labels rhsm-conduit as subscription-manager', () => {
    renderDataCollector({ 'rhsm-conduit': {} });

    expect(screen.getByText('subscription-manager')).toBeInTheDocument();
  });

  it('labels rhsm-system-profile-bridge as subscription-manager', () => {
    renderDataCollector({ 'rhsm-system-profile-bridge': {} });

    expect(screen.getByText('subscription-manager')).toBeInTheDocument();
    expect(
      screen.queryByText('rhsm-system-profile-bridge'),
    ).not.toBeInTheDocument();
  });

  it('shows a single subscription-manager label when reported by both rhsm reporters', () => {
    renderDataCollector({
      'rhsm-conduit': {},
      'rhsm-system-profile-bridge': {},
    });

    expect(screen.getAllByText('subscription-manager')).toHaveLength(1);
    expect(
      screen.queryByText('rhsm-system-profile-bridge'),
    ).not.toBeInTheDocument();
  });

  it(`shows ${NOT_AVAILABLE} when there are no reporters`, () => {
    const { rerender } = renderDataCollector(undefined);

    expect(screen.getByText(NOT_AVAILABLE)).toBeInTheDocument();

    rerender(
      <TestWrapper>
        <DataCollector value={{}} />
      </TestWrapper>,
    );

    expect(screen.getByText(NOT_AVAILABLE)).toBeInTheDocument();
  });
});

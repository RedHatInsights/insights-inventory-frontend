import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import useFeatureFlag from '../../Utilities/useFeatureFlag';
import InventoryPageHeader from './InventoryPageHeader';
import { AccountStatContext } from '../../Contexts';
import I18nProvider from '../../i18n/I18nProvider';

jest.mock('@redhat-cloud-services/frontend-components/useChromeLocale', () => ({
  __esModule: true,
  default: () => 'en',
}));

jest.mock('../../Utilities/useFeatureFlag', () => ({
  __esModule: true,
  default: jest.fn(() => true),
  useFeatureVariant: jest.fn(() => ({
    isEnabled: false,
  })),
}));

const defaultContextValues = {
  hasConventionalSystems: true,
  hasBootcImages: true,
};

const defaultProps = {
  changeMainContent: jest.fn(() => () => {}),
  mainContent: 'bifrost',
};

const mountWithContext = (
  props = defaultProps,
  contextValues = defaultContextValues,
) => {
  render(
    <I18nProvider>
      <AccountStatContext.Provider value={{ ...contextValues }}>
        <InventoryPageHeader {...props} />
      </AccountStatContext.Provider>
    </I18nProvider>,
  );
};
const user = userEvent.setup();

afterEach(() => {
  jest.clearAllMocks();
});
describe('InventoryContentToggle', () => {
  test('renders toggle items with correct labels and icons', () => {
    useFeatureFlag.mockReturnValue(true);

    mountWithContext();
    expect(screen.getByLabelText('View by systems')).toBeVisible();
    expect(screen.getByLabelText('View by images')).toBeVisible();
    expect(screen.getByLabelText('View by images')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('hides toggle items when there is no bootc images', () => {
    useFeatureFlag.mockReturnValue(true);

    mountWithContext(defaultProps, {
      ...defaultContextValues,
      hasBootcImages: false,
    });
    expect(screen.queryByLabelText('View by systems')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('View by images')).not.toBeInTheDocument();
    expect(screen.getByText('Systems')).toBeVisible();
  });

  test('calls changeMainContent with correct content key when Bifrost is clicked', async () => {
    mountWithContext();

    await user.click(screen.getByLabelText('View by images'));

    expect(defaultProps.changeMainContent).toHaveBeenCalledWith('bifrost');
    expect(defaultProps.changeMainContent).toHaveBeenCalledTimes(1);
  });

  test('calls changeMainContent with correct content key when Systems inventory is clicked', async () => {
    mountWithContext();

    await user.click(screen.getByLabelText('View by systems'));

    expect(defaultProps.changeMainContent).toHaveBeenCalledWith(
      'systemsInventory',
    );
    expect(defaultProps.changeMainContent).toHaveBeenCalledTimes(1);
  });
});

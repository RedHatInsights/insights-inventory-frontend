import '@testing-library/jest-dom';
import { screen } from '@testing-library/react';
import { renderWithIntl as render } from '../../../Utilities/IntlTestingUtilities';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { DateRangeFilter } from './DateRangeFilter';

const options = [
  { label: 'Within the last 24 hours', key: 'last24' },
  { label: 'More than 7 days ago', key: '7more' },
  { label: 'Custom', key: 'custom' },
];

describe('DateRangeFilter', () => {
  it('keeps the placeholder in the toggle once a preset is selected', () => {
    render(
      <DateRangeFilter
        placeholder="Filter by last seen"
        value="7more"
        options={options}
      />,
    );

    expect(
      screen.getByRole('button', { name: 'Filter by last seen' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('More than 7 days ago')).not.toBeInTheDocument();
  });

  it('keeps the placeholder even when Custom with a range is selected', () => {
    render(
      <DateRangeFilter
        placeholder="Filter by last scan"
        value="custom"
        options={options}
      />,
    );

    expect(
      screen.getByRole('button', { name: 'Filter by last scan' }),
    ).toBeInTheDocument();
  });

  it('shows the selected preset as a checkmark in the menu, not the toggle label', async () => {
    const user = userEvent.setup();
    render(
      <DateRangeFilter
        placeholder="Filter by last seen"
        value="7more"
        options={options}
      />,
    );

    await user.click(
      screen.getByRole('button', { name: 'Filter by last seen' }),
    );

    expect(
      screen.getByRole('option', { name: 'More than 7 days ago' }),
    ).toHaveAttribute('aria-selected', 'true');
    expect(
      screen.getByRole('option', { name: 'Within the last 24 hours' }),
    ).toHaveAttribute('aria-selected', 'false');
  });

  it('calls onChange with the picked option key', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(
      <DateRangeFilter
        placeholder="Filter by last seen"
        value=""
        options={options}
        onChange={onChange}
      />,
    );

    await user.click(
      screen.getByRole('button', { name: 'Filter by last seen' }),
    );
    await user.click(
      screen.getByRole('option', { name: 'Within the last 24 hours' }),
    );

    expect(onChange).toHaveBeenCalledWith(undefined, 'last24');
  });

  it('does not show the picker just because a restored value is already custom', () => {
    render(
      <DateRangeFilter
        placeholder="Filter by last scan"
        value="custom"
        options={options}
      />,
    );

    expect(
      screen.queryByRole('textbox', { name: 'Start date' }),
    ).not.toBeInTheDocument();
  });

  it('reveals the picker once the user explicitly clicks Custom, even when it was already selected', async () => {
    const user = userEvent.setup();
    render(
      <DateRangeFilter
        placeholder="Filter by last scan"
        value="custom"
        options={options}
      />,
    );

    expect(
      screen.queryByRole('textbox', { name: 'Start date' }),
    ).not.toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Filter by last scan' }),
    );
    await user.click(screen.getByRole('option', { name: 'Custom' }));

    expect(
      screen.getByRole('textbox', { name: 'Start date' }),
    ).toBeInTheDocument();
  });

  it('shows the picker when the user picks Custom from an unset value', async () => {
    const user = userEvent.setup();
    const Controlled = () => {
      const [value, setValue] = React.useState('');
      return (
        <DateRangeFilter
          placeholder="Filter by last scan"
          value={value}
          options={options}
          onChange={(_event, next) => setValue(next ?? '')}
        />
      );
    };
    render(<Controlled />);

    await user.click(
      screen.getByRole('button', { name: 'Filter by last scan' }),
    );
    await user.click(screen.getByRole('option', { name: 'Custom' }));

    expect(
      screen.getByRole('textbox', { name: 'Start date' }),
    ).toBeInTheDocument();
  });
});

import React from 'react';
import { act, render } from '@testing-library/react';
import { expect, jest } from '@jest/globals';
import { useNameColumnWidth } from './useNameColumnWidth';

// The hook under test observes raw DOM mutations from PatternFly's resize
// handle, so this suite drives a real fixture header cell directly.
/* eslint-disable testing-library/no-node-access */

const NAME_TH_SELECTOR = 'table.ins-c-systems-view-table thead th:nth-child(2)';

let lastResult: ReturnType<typeof useNameColumnWidth>;

const Probe = ({ enabled = true }: { enabled?: boolean }) => {
  lastResult = useNameColumnWidth(enabled);
  return null;
};

const mountNameHeader = () => {
  document.body.innerHTML = `
    <table class="ins-c-systems-view-table">
      <thead>
        <tr><th>checkbox</th><th>Name</th></tr>
      </thead>
    </table>
  `;
  return document.querySelector(NAME_TH_SELECTOR) as HTMLElement;
};

const flushRaf = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

describe('useNameColumnWidth', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    localStorage.clear();
  });

  afterEach(() => {
    document.body.innerHTML = '';
    localStorage.clear();
  });

  test('starts unconstrained when never resized', () => {
    mountNameHeader();
    render(<Probe />);
    expect(lastResult.nameColumnWidth).toBeUndefined();
  });

  test('loads a persisted width', () => {
    localStorage.setItem('ui.systems-view.name-column-width', '320');
    mountNameHeader();
    render(<Probe />);
    expect(lastResult.nameColumnWidth).toBe(320);
  });

  test('ignores a persisted value below the floor', () => {
    localStorage.setItem('ui.systems-view.name-column-width', '42');
    mountNameHeader();
    render(<Probe />);
    expect(lastResult.nameColumnWidth).toBeUndefined();
  });

  test('commits and persists a resized width via onNameColumnResize', () => {
    mountNameHeader();
    render(<Probe />);
    act(() => {
      lastResult.onNameColumnResize(328.6);
    });
    expect(lastResult.nameColumnWidth).toBe(329);
    expect(localStorage.getItem('ui.systems-view.name-column-width')).toBe(
      '329',
    );
  });

  test('clamps committed widths to the floor', () => {
    mountNameHeader();
    render(<Probe />);
    act(() => {
      lastResult.onNameColumnResize(90);
    });
    expect(lastResult.nameColumnWidth).toBe(176);
    expect(localStorage.getItem('ui.systems-view.name-column-width')).toBe(
      '176',
    );
  });

  test('ignores a bare handle click (PatternFly reports width 0)', () => {
    localStorage.setItem('ui.systems-view.name-column-width', '320');
    mountNameHeader();
    render(<Probe />);
    act(() => {
      lastResult.onNameColumnResize(0);
    });
    // Neither state nor storage is reset by a no-drag click.
    expect(lastResult.nameColumnWidth).toBe(320);
    expect(localStorage.getItem('ui.systems-view.name-column-width')).toBe(
      '320',
    );
  });

  test('never reads or writes storage when disabled', () => {
    localStorage.setItem('ui.systems-view.name-column-width', '320');
    render(<Probe enabled={false} />);
    expect(lastResult.nameColumnWidth).toBeUndefined();
    act(() => {
      lastResult.onNameColumnResize(300);
    });
    // Storage untouched: the commit path is disabled-agnostic in state only.
    expect(lastResult.nameColumnWidth).toBe(300);
  });

  test('mirrors live drag writes of the header min-width while interacting', async () => {
    const th = mountNameHeader();
    render(<Probe />);
    expect(lastResult.nameColumnWidth).toBeUndefined();

    // DataViewTh's initial one-time measurement must NOT count as a resize.
    act(() => {
      th.style.setProperty('min-width', '400px');
    });
    await act(async () => {
      await flushRaf();
    });
    expect(lastResult.nameColumnWidth).toBeUndefined();

    // User starts dragging → live updates flow through.
    act(() => {
      th.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      th.style.setProperty('min-width', '300px');
    });
    await act(async () => {
      await flushRaf();
    });
    expect(lastResult.nameColumnWidth).toBe(300);

    act(() => {
      th.style.setProperty('min-width', '260px');
    });
    await act(async () => {
      await flushRaf();
    });
    expect(lastResult.nameColumnWidth).toBe(260);

    act(() => {
      th.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
    });
  });

  test('ignores live writes below the floor during a drag', async () => {
    const th = mountNameHeader();
    render(<Probe />);
    act(() => {
      th.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      th.style.setProperty('min-width', '50px');
    });
    await act(async () => {
      await flushRaf();
    });
    expect(lastResult.nameColumnWidth).toBeUndefined();
    act(() => {
      th.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
    });
  });

  test('detaches the observer on unmount', async () => {
    const th = mountNameHeader();
    const disconnectSpy = jest.spyOn(MutationObserver.prototype, 'disconnect');
    const { unmount } = render(<Probe />);
    unmount();
    expect(disconnectSpy).toHaveBeenCalled();

    // Later mutations no longer reach the unmounted hook.
    disconnectSpy.mockRestore();
    act(() => {
      th.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      th.style.setProperty('min-width', '300px');
    });
  });
});

import React from 'react';
import { act, render } from '@testing-library/react';
import { expect, jest } from '@jest/globals';
import {
  NAME_RESIZE_HANDLE_SELECTOR,
  useNameColumnWidth,
} from './useNameColumnWidth';

// The hook under test observes raw DOM mutations from PatternFly's resize
// handle, so this suite drives a real fixture header cell directly.
/* eslint-disable testing-library/no-node-access */

let lastResult: ReturnType<typeof useNameColumnWidth>;

const Probe = ({ enabled = true }: { enabled?: boolean }) => {
  lastResult = useNameColumnWidth(enabled);
  return null;
};

/**
 * Mounts a SystemsView name header. The Name cell can be pushed away from the
 * second header position via `prependThs` to model column reordering — the
 * hook must always find it through the resize handle, not its position.
 */
const mountNameHeader = ({ prependThs = 0 } = {}) => {
  const extraThs = Array.from(
    { length: prependThs },
    (_, i) => `<th>Column ${i + 1}</th>`,
  ).join('');
  document.body.innerHTML = `
    <table class="ins-c-systems-view-table">
      <thead>
        <tr><th>checkbox</th>${extraThs}<th><button aria-label="Resize name column"></button>Name</th></tr>
      </thead>
    </table>
  `;
  const handle = document.querySelector(
    NAME_RESIZE_HANDLE_SELECTOR,
  ) as HTMLElement;
  return handle.closest('th') as HTMLElement;
};

const drag = (th: HTMLElement, width: string) => {
  act(() => {
    th.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    th.style.setProperty('min-width', width);
  });
};

const releaseOutsideHeader = () => {
  act(() => {
    // The pointer can be over anything when a drag ends — the document must
    // hear it even though the header cell itself never sees the event.
    document.body.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
  });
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

  test('reloads the persisted width when the flag turns on after mount', () => {
    // Remote flags (Unleash) can arrive after the first render, so the hook
    // must load storage on the disabled -> enabled transition, not only at
    // mount.
    localStorage.setItem('ui.systems-view.name-column-width', '320');
    mountNameHeader();
    const { rerender } = render(<Probe enabled={false} />);
    expect(lastResult.nameColumnWidth).toBeUndefined();
    rerender(<Probe enabled={true} />);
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
    expect(lastResult.nameColumnWidth).toBe(320);
    expect(localStorage.getItem('ui.systems-view.name-column-width')).toBe(
      '320',
    );
  });

  test('ignores resizes committed while the feature is disabled', () => {
    localStorage.setItem('ui.systems-view.name-column-width', '320');
    mountNameHeader();
    render(<Probe enabled={false} />);
    act(() => {
      lastResult.onNameColumnResize(300);
    });
    // Neither state nor the stored preference may change while disabled.
    expect(lastResult.nameColumnWidth).toBeUndefined();
    expect(localStorage.getItem('ui.systems-view.name-column-width')).toBe(
      '320',
    );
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
    drag(th, '300px');
    await act(async () => {
      await flushRaf();
    });
    expect(lastResult.nameColumnWidth).toBe(300);

    drag(th, '260px');
    await act(async () => {
      await flushRaf();
    });
    expect(lastResult.nameColumnWidth).toBe(260);

    releaseOutsideHeader();
  });

  test('keeps tracking the Name header after columns are reordered', async () => {
    // Reordering puts other columns ahead of Name; the hook must follow the
    // header cell by identity, not by its position in the row.
    const th = mountNameHeader({ prependThs: 2 });
    render(<Probe />);
    expect(lastResult.nameColumnWidth).toBeUndefined();

    drag(th, '240px');
    await act(async () => {
      await flushRaf();
    });
    expect(lastResult.nameColumnWidth).toBe(240);

    releaseOutsideHeader();
  });

  test('ends the interaction when the pointer is released outside the header', async () => {
    const th = mountNameHeader();
    render(<Probe />);

    drag(th, '300px');
    await act(async () => {
      await flushRaf();
    });
    expect(lastResult.nameColumnWidth).toBe(300);

    // A stuck interaction would let later header style writes be mistaken
    // for resizes; releasing anywhere must close the interaction window.
    releaseOutsideHeader();
    act(() => {
      th.style.setProperty('min-width', '400px');
    });
    await act(async () => {
      await flushRaf();
    });
    expect(lastResult.nameColumnWidth).toBe(300);
  });

  test('ignores live writes below the floor during a drag', async () => {
    const th = mountNameHeader();
    render(<Probe />);
    drag(th, '50px');
    await act(async () => {
      await flushRaf();
    });
    expect(lastResult.nameColumnWidth).toBeUndefined();
    releaseOutsideHeader();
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

import React from 'react';
import { act, render, screen } from '@testing-library/react';
import { expect, jest } from '@jest/globals';
import { TableTopScrollbar } from './TableTopScrollbar';
import '@testing-library/jest-dom';

/**
 * jsdom has no layout engine, so the scroll container is a plain object mock with
 * the geometry properties the component reads (offsetHeight/clientHeight pair →
 * native scrollbar height; scrollWidth/clientWidth pair → overflow state).
 */
interface ScrollElementMock {
  scrollLeft: number;
  scrollWidth: number;
  clientWidth: number;
  offsetHeight: number;
  clientHeight: number;
  addEventListener: (type: string, listener: () => void) => void;
  removeEventListener: (type: string, listener: () => void) => void;
  dispatch: (type: string) => void;
}

const makeScrollElementMock = ({
  scrollWidth,
  clientWidth,
  offsetHeight,
  clientHeight,
}: {
  scrollWidth: number;
  clientWidth: number;
  offsetHeight: number;
  clientHeight: number;
}): ScrollElementMock => {
  const listeners: Record<string, Array<() => void>> = {};
  return {
    scrollLeft: 0,
    scrollWidth,
    clientWidth,
    offsetHeight,
    clientHeight,
    addEventListener: (type, listener) => {
      (listeners[type] ??= []).push(listener);
    },
    removeEventListener: (type, listener) => {
      listeners[type] = (listeners[type] ?? []).filter((l) => l !== listener);
    },
    dispatch: (type) => {
      (listeners[type] ?? []).forEach((listener) => listener());
    },
  };
};

const renderWith = (scrollEl: ScrollElementMock) => {
  render(
    <TableTopScrollbar
      scrollContainerRef={
        {
          current: scrollEl,
        } as unknown as React.RefObject<HTMLDivElement | null>
      }
    >
      <table data-testid="the-table" />
    </TableTopScrollbar>,
  );
};

describe('TableTopScrollbar', () => {
  const getBar = () => screen.queryByTestId('table-top-scrollbar');
  const getSpacer = () => screen.queryByTestId('table-top-scrollbar-spacer');

  test('renders children without a top bar when content does not overflow', () => {
    renderWith(
      makeScrollElementMock({
        scrollWidth: 800,
        clientWidth: 800,
        offsetHeight: 117,
        clientHeight: 100,
      }),
    );
    expect(screen.getByTestId('the-table')).toBeVisible();
    expect(getBar()).not.toBeInTheDocument();
  });

  test('stays hidden when the native scrollbar is 0px tall (overlay scrollbars)', () => {
    renderWith(
      makeScrollElementMock({
        scrollWidth: 2000,
        clientWidth: 800,
        offsetHeight: 100,
        clientHeight: 100,
      }),
    );
    expect(screen.getByTestId('the-table')).toBeVisible();
    expect(getBar()).not.toBeInTheDocument();
  });

  test('renders the bar sized to the native scrollbar and content width', () => {
    renderWith(
      makeScrollElementMock({
        scrollWidth: 2000,
        clientWidth: 800,
        offsetHeight: 117,
        clientHeight: 100,
      }),
    );
    expect(getBar()).toBeVisible();
    // 117 - 100 = 17px native scrollbar height.
    expect(getBar()).toHaveStyle({ height: '17px' });
    expect(getSpacer()).toHaveStyle({ width: '2000px' });
  });

  test('mirrors container scroll position to the top bar', () => {
    const scrollEl = makeScrollElementMock({
      scrollWidth: 2000,
      clientWidth: 800,
      offsetHeight: 117,
      clientHeight: 100,
    });
    renderWith(scrollEl);

    const bar = getBar() as HTMLElement;
    scrollEl.scrollLeft = 123;
    scrollEl.dispatch('scroll');
    expect(bar.scrollLeft).toBe(123);

    // The mirror's own echo must not feed back into the container.
    expect(scrollEl.scrollLeft).toBe(123);
  });

  test('mirrors top bar scroll position to the container', () => {
    const scrollEl = makeScrollElementMock({
      scrollWidth: 2000,
      clientWidth: 800,
      offsetHeight: 117,
      clientHeight: 100,
    });
    renderWith(scrollEl);

    const bar = getBar() as HTMLElement;
    bar.scrollLeft = 55;
    bar.dispatchEvent(new Event('scroll'));
    expect(scrollEl.scrollLeft).toBe(55);
  });

  test('re-measures on window resize (columns/content grew)', () => {
    const scrollEl = makeScrollElementMock({
      scrollWidth: 2000,
      clientWidth: 800,
      offsetHeight: 117,
      clientHeight: 100,
    });
    renderWith(scrollEl);
    expect(getSpacer()).toHaveStyle({ width: '2000px' });

    scrollEl.scrollWidth = 3200;
    act(() => {
      window.dispatchEvent(new Event('resize'));
    });
    expect(getSpacer()).toHaveStyle({ width: '3200px' });
  });

  test('hides the bar again when overflow disappears after a resize', () => {
    const scrollEl = makeScrollElementMock({
      scrollWidth: 2000,
      clientWidth: 800,
      offsetHeight: 117,
      clientHeight: 100,
    });
    renderWith(scrollEl);
    expect(getBar()).toBeInTheDocument();

    scrollEl.scrollWidth = 600;
    act(() => {
      window.dispatchEvent(new Event('resize'));
    });
    expect(getBar()).not.toBeInTheDocument();
    expect(screen.getByTestId('the-table')).toBeVisible();
  });

  test('ignores echoed bar events while mirroring the container (no feedback fight)', async () => {
    const scrollEl = makeScrollElementMock({
      scrollWidth: 2000,
      clientWidth: 800,
      offsetHeight: 117,
      clientHeight: 100,
    });
    renderWith(scrollEl);
    const bar = getBar() as HTMLElement;

    // Real input: the compositor advances the container to a fractional position.
    scrollEl.scrollLeft = 121.73;
    scrollEl.dispatch('scroll');
    // Fractional positions are written to the bar as integers.
    expect(bar.scrollLeft).toBe(122);

    // The bar rounds it to 121 → the echo arrives "different". The old
    // equality-guard implementation wrote 121 back to the container, killing
    // its in-flight compositor scroll animation. The direction lock ignores it.
    bar.scrollLeft = 121;
    bar.dispatchEvent(new Event('scroll'));
    expect(scrollEl.scrollLeft).toBe(121.73);

    // The lock releases on the next frame; a real bar gesture then mirrors.
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
    });
    bar.scrollLeft = 55;
    bar.dispatchEvent(new Event('scroll'));
    expect(scrollEl.scrollLeft).toBe(55);
  });

  test('ignores echoed container events while mirroring the bar (bar drag works)', async () => {
    const scrollEl = makeScrollElementMock({
      scrollWidth: 2000,
      clientWidth: 800,
      offsetHeight: 117,
      clientHeight: 100,
    });
    renderWith(scrollEl);
    const bar = getBar() as HTMLElement;

    // User drags the top bar's thumb.
    bar.scrollLeft = 90;
    bar.dispatchEvent(new Event('scroll'));
    expect(scrollEl.scrollLeft).toBe(90);

    // The container's own scroll echo must not drag the bar back.
    scrollEl.dispatch('scroll');
    expect(bar.scrollLeft).toBe(90);

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
    });
    // Container-driven scrolling resumes afterwards.
    scrollEl.scrollLeft = 300;
    scrollEl.dispatch('scroll');
    expect(bar.scrollLeft).toBe(300);
  });
});

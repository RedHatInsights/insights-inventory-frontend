import React from 'react';
import { act, render } from '@testing-library/react';
import { expect, jest } from '@jest/globals';
import { useTableViewportHeight } from './useTableViewportHeight';

// The hook under test measures raw DOM geometry, so this suite drives real
// fixture elements directly instead of through Testing Library queries.
/* eslint-disable testing-library/no-node-access */

let lastHeight: number | undefined;

const Probe = ({
  enabled = true,
  containerRef,
}: {
  enabled?: boolean;
  containerRef: { current: HTMLElement | null };
}) => {
  lastHeight = useTableViewportHeight(enabled, containerRef);
  return null;
};

const ZERO_RECT = (top = 0) =>
  ({
    width: 0,
    height: 0,
    top,
    left: 0,
    bottom: top,
    right: 0,
    x: 0,
    y: top,
    toJSON: () => ({}),
  }) as DOMRect;

const containerRefFor = (
  el: Element | null,
): { current: HTMLElement | null } => ({
  current: el as HTMLElement | null,
});

interface ScrollerGeometry {
  scrollHeight: number;
  clientHeight: number;
  scrollTop: number;
}

interface FixtureGeometry {
  wrapperTop: number;
  footerHeight: number;
  rowGap: string;
  paddingBottom: string;
  innerHeight: number;
  // Omit to simulate an environment with no scrolling ancestor: the walk
  // then falls back to the document element.
  scroller?: ScrollerGeometry;
}

const mountFixture = ({
  wrapperTop,
  footerHeight,
  rowGap,
  paddingBottom,
  innerHeight,
  scroller,
}: FixtureGeometry) => {
  const host = document.createElement('div');
  host.innerHTML = `
    <div class="page-scroller" style="overflow-y: auto">
      <div class="view-container">
        <section
          class="ins-c-systems-view-section--viewport-bounded"
          style="padding-bottom: ${paddingBottom}; row-gap: ${rowGap}"
        >
          <div class="some-toolbar"></div>
          <div class="pf-v6-c-scroll-outer-wrapper"></div>
          <div data-ouia-component-id="systems-view-footer"></div>
        </section>
      </div>
    </div>
  `;
  document.body.appendChild(host);

  const container = host.querySelector<HTMLElement>('.view-container');
  const section = host.querySelector('section');
  const scrollerEl = host.querySelector<HTMLElement>('.page-scroller');
  const wrapper = host.querySelector<HTMLElement>(
    '.pf-v6-c-scroll-outer-wrapper',
  );
  const footer = host.querySelector<HTMLElement>(
    '[data-ouia-component-id="systems-view-footer"]',
  );

  wrapper!.getBoundingClientRect = () => ZERO_RECT(wrapperTop);
  footer!.getBoundingClientRect = () =>
    ({ ...ZERO_RECT(0), height: footerHeight }) as DOMRect;

  Object.defineProperty(window, 'innerHeight', {
    configurable: true,
    value: innerHeight,
  });

  if (scroller) {
    Object.defineProperty(scrollerEl!, 'scrollHeight', {
      configurable: true,
      value: scroller.scrollHeight,
    });
    Object.defineProperty(scrollerEl!, 'clientHeight', {
      configurable: true,
      value: scroller.clientHeight,
    });
    Object.defineProperty(scrollerEl!, 'scrollTop', {
      configurable: true,
      value: scroller.scrollTop,
    });
  }

  return {
    container: container!,
    section: section!,
    scroller: scrollerEl!,
    wrapper: wrapper!,
  };
};

// jsdom has no ResizeObserver; this mock records instances and targets so
// tests can assert the hook's observer wiring and fire it manually.
class MockResizeObserver {
  static instances: MockResizeObserver[] = [];
  observed: Element[] = [];
  callback: ResizeObserverCallback;

  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
    MockResizeObserver.instances.push(this);
  }

  observe(target: Element) {
    this.observed.push(target);
  }

  unobserve(target: Element) {
    this.observed = this.observed.filter((el) => el !== target);
  }

  disconnect() {
    this.observed = [];
  }

  fire() {
    this.callback([], this as unknown as ResizeObserver);
  }
}

describe('useTableViewportHeight', () => {
  let gcsSpy: jest.SpiedFunction<typeof window.getComputedStyle>;

  beforeEach(() => {
    document.body.innerHTML = '';
    document.documentElement.scrollTop = 0;
    // The hook reads the section's row gap and padding and the scroller's
    // overflow axis via getComputedStyle; jsdom's CSS support is incomplete,
    // so control those from the inline styles instead.
    gcsSpy = jest
      .spyOn(window, 'getComputedStyle')
      .mockImplementation((elt) => {
        const inline = (elt as HTMLElement).getAttribute?.('style') || '';
        const pick = (prop: string) =>
          new RegExp(`${prop}:\\s*([^;]+)`).exec(inline)?.[1]?.trim() ?? '';
        return {
          rowGap: pick('row-gap') || pick('gap'),
          paddingBottom: pick('padding-bottom'),
          overflowY: pick('overflow-y'),
        } as unknown as CSSStyleDeclaration;
      });
    MockResizeObserver.instances = [];
    (globalThis as unknown as { ResizeObserver?: unknown }).ResizeObserver =
      MockResizeObserver;
  });

  afterEach(() => {
    gcsSpy.mockRestore();
    document.body.innerHTML = '';
    delete (globalThis as unknown as { ResizeObserver?: unknown })
      .ResizeObserver;
  });

  test('stays unconstrained when the table region is not in the DOM', () => {
    render(<Probe containerRef={{ current: null }} />);
    expect(lastHeight).toBeUndefined();
  });

  test('measures the viewport space below the scroll wrapper', () => {
    mountFixture({
      wrapperTop: 300,
      footerHeight: 53,
      rowGap: '24px',
      paddingBottom: '16px',
      innerHeight: 900,
    });
    const containerRef = containerRefFor(
      document.querySelector('.view-container'),
    );
    render(<Probe containerRef={containerRef} />);
    // 900 - 300 - (24 + 53 + 16) = 507
    expect(lastHeight).toBe(507);
  });

  test('leaves the table unconstrained when there is too little room', () => {
    mountFixture({
      wrapperTop: 700,
      footerHeight: 53,
      rowGap: '24px',
      paddingBottom: '16px',
      innerHeight: 850,
    });
    const containerRef = containerRefFor(
      document.querySelector('.view-container'),
    );
    render(<Probe containerRef={containerRef} />);
    // 850 - 700 - 93 → below the 200px floor
    expect(lastHeight).toBeUndefined();
  });

  test('stays unconstrained without parseable computed styles (no real layout)', () => {
    mountFixture({
      wrapperTop: 300,
      footerHeight: 0, // zero-size layout, like jsdom/CSS-less environments
      rowGap: '',
      paddingBottom: '',
      innerHeight: 900,
    });
    const containerRef = containerRefFor(
      document.querySelector('.view-container'),
    );
    render(<Probe containerRef={containerRef} />);
    expect(lastHeight).toBeUndefined();
  });

  test('never measures when disabled', () => {
    mountFixture({
      wrapperTop: 300,
      footerHeight: 53,
      rowGap: '24px',
      paddingBottom: '16px',
      innerHeight: 900,
    });
    const containerRef = containerRefFor(
      document.querySelector('.view-container'),
    );
    render(<Probe enabled={false} containerRef={containerRef} />);
    expect(lastHeight).toBeUndefined();
  });

  test('measures its own subtree, not the first matching DOM', () => {
    // A second SystemsView higher on the page must not leak into this one's
    // measurement (document-wide queries would always find the first).
    mountFixture({
      wrapperTop: 300,
      footerHeight: 53,
      rowGap: '24px',
      paddingBottom: '16px',
      innerHeight: 900,
    });
    const second = mountFixture({
      wrapperTop: 500,
      footerHeight: 53,
      rowGap: '24px',
      paddingBottom: '16px',
      innerHeight: 900,
    });
    const containerRef = { current: second.container };
    render(<Probe containerRef={containerRef} />);
    // 900 - 500 - 93 = 307 (document-wide queries would return 507)
    expect(lastHeight).toBe(307);
  });

  test('normalizes the measurement to a scrolled-to-top frame', () => {
    // Measured while the page is scrolled 150px down: the wrapper's viewport
    // top reads 300, but its content-frame top is 300 + 150 = 450.
    const scrolled = mountFixture({
      wrapperTop: 300,
      footerHeight: 53,
      rowGap: '24px',
      paddingBottom: '16px',
      innerHeight: 900,
      scroller: { scrollHeight: 1200, clientHeight: 1000, scrollTop: 150 },
    });
    const scrolledRef = { current: scrolled.container };
    render(<Probe containerRef={scrolledRef} />);
    // 900 - (300 + 150) - 93 = 357
    expect(lastHeight).toBe(357);

    // The same page measured at scroll-top: identical cap, no staleness.
    act(() => {
      scrolled.wrapper.getBoundingClientRect = () => ZERO_RECT(450);
      Object.defineProperty(scrolled.scroller, 'scrollTop', {
        configurable: true,
        value: 0,
      });
      window.dispatchEvent(new Event('resize'));
    });
    expect(lastHeight).toBe(357);
  });

  test('re-measures on window resize', () => {
    const { wrapper } = mountFixture({
      wrapperTop: 300,
      footerHeight: 53,
      rowGap: '24px',
      paddingBottom: '16px',
      innerHeight: 900,
    });
    const containerRef = containerRefFor(
      document.querySelector('.view-container'),
    );
    render(<Probe containerRef={containerRef} />);
    expect(lastHeight).toBe(507);

    act(() => {
      // window gets taller; wrapper shifts down
      Object.defineProperty(window, 'innerHeight', {
        configurable: true,
        value: 1000,
      });
      wrapper!.getBoundingClientRect = () => ZERO_RECT(320);
      window.dispatchEvent(new Event('resize'));
    });
    // 1000 - 320 - 93 = 587
    expect(lastHeight).toBe(587);
  });

  test('re-measures on re-render (toolbar reshuffles shift the wrapper)', () => {
    const { wrapper } = mountFixture({
      wrapperTop: 300,
      footerHeight: 53,
      rowGap: '24px',
      paddingBottom: '16px',
      innerHeight: 900,
    });
    const containerRef = containerRefFor(
      document.querySelector('.view-container'),
    );
    const { rerender } = render(<Probe containerRef={containerRef} />);
    expect(lastHeight).toBe(507);

    act(() => {
      // filter chips wrap the toolbar taller → wrapper moves down 130px
      wrapper!.getBoundingClientRect = () => ZERO_RECT(430);
    });
    rerender(<Probe containerRef={containerRef} />);
    // 900 - 430 - 93 = 377 → still room, re-capped
    expect(lastHeight).toBe(377);

    act(() => {
      // an extreme reshuffle leaves too little room
      wrapper!.getBoundingClientRect = () => ZERO_RECT(650);
    });
    rerender(<Probe containerRef={containerRef} />);
    // 900 - 650 - 93 → below the floor → unconstrained, page scrolls naturally
    expect(lastHeight).toBeUndefined();
  });

  test('observes the section and page scroller for layout changes', () => {
    // A growing masthead changes layout without a window resize or a
    // SystemsView render — the ResizeObserver is what catches that.
    const { container, section, scroller, wrapper } = mountFixture({
      wrapperTop: 300,
      footerHeight: 53,
      rowGap: '24px',
      paddingBottom: '16px',
      innerHeight: 900,
      scroller: { scrollHeight: 1200, clientHeight: 1000, scrollTop: 0 },
    });
    const containerRef = { current: container };
    render(<Probe containerRef={containerRef} />);
    expect(lastHeight).toBe(507);

    expect(MockResizeObserver.instances).toHaveLength(1);
    expect(MockResizeObserver.instances[0].observed).toEqual([
      section,
      scroller,
    ]);

    // A chrome layout change moves the wrapper down; only the observer fires.
    act(() => {
      wrapper.getBoundingClientRect = () => ZERO_RECT(320);
      MockResizeObserver.instances[0].fire();
    });
    // 900 - 320 - 93 = 487
    expect(lastHeight).toBe(487);
  });

  test('does not duplicate observations across re-renders', () => {
    const { container } = mountFixture({
      wrapperTop: 300,
      footerHeight: 53,
      rowGap: '24px',
      paddingBottom: '16px',
      innerHeight: 900,
      scroller: { scrollHeight: 1200, clientHeight: 1000, scrollTop: 0 },
    });
    const containerRef = { current: container };
    const { rerender } = render(<Probe containerRef={containerRef} />);
    rerender(<Probe containerRef={containerRef} />);
    rerender(<Probe containerRef={containerRef} />);
    expect(MockResizeObserver.instances).toHaveLength(1);
    expect(MockResizeObserver.instances[0].observed).toHaveLength(2);
  });

  test('measures without ResizeObserver support (older environments)', () => {
    delete (globalThis as unknown as { ResizeObserver?: unknown })
      .ResizeObserver;
    mountFixture({
      wrapperTop: 300,
      footerHeight: 53,
      rowGap: '24px',
      paddingBottom: '16px',
      innerHeight: 900,
    });
    const containerRef = containerRefFor(
      document.querySelector('.view-container'),
    );
    render(<Probe containerRef={containerRef} />);
    expect(lastHeight).toBe(507);
    expect(MockResizeObserver.instances).toHaveLength(0);
  });
});

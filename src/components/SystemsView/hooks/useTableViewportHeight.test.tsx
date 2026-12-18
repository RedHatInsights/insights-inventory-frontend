import React from 'react';
import { act, render } from '@testing-library/react';
import { expect, jest } from '@jest/globals';
import { useTableViewportHeight } from './useTableViewportHeight';

// The hook under test measures raw DOM geometry, so this suite drives real
// fixture elements directly instead of through Testing Library queries.
/* eslint-disable testing-library/no-node-access */

let lastHeight: number | undefined;

const Probe = ({ enabled = true }: { enabled?: boolean }) => {
  lastHeight = useTableViewportHeight(enabled);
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

interface FixtureGeometry {
  wrapperTop: number;
  footerHeight: number;
  rowGap: string;
  paddingBottom: string;
  innerHeight: number;
}

const mountFixture = ({
  wrapperTop,
  footerHeight,
  rowGap,
  paddingBottom,
  innerHeight,
}: FixtureGeometry) => {
  document.body.innerHTML = `
    <section
      class="ins-c-systems-view-section--viewport-bounded"
      style="padding-bottom: ${paddingBottom}; row-gap: ${rowGap}"
    >
      <div class="some-toolbar"></div>
      <div class="pf-v6-c-scroll-outer-wrapper"></div>
      <div data-ouia-component-id="systems-view-footer"></div>
    </section>
  `;
  const wrapper = document.querySelector('.pf-v6-c-scroll-outer-wrapper');
  const footer = document.querySelector(
    '[data-ouia-component-id="systems-view-footer"]',
  );
  wrapper!.getBoundingClientRect = () => ZERO_RECT(wrapperTop);
  footer!.getBoundingClientRect = () =>
    ({ ...ZERO_RECT(0), height: footerHeight }) as DOMRect;

  Object.defineProperty(window, 'innerHeight', {
    configurable: true,
    value: innerHeight,
  });
  return { wrapper, footer };
};

describe('useTableViewportHeight', () => {
  let gcsSpy: jest.SpiedFunction<typeof window.getComputedStyle>;

  beforeEach(() => {
    document.body.innerHTML = '';
    // The hook reads the section's row gap and padding via getComputedStyle;
    // jsdom's CSS support is incomplete, so control those directly.
    gcsSpy = jest
      .spyOn(window, 'getComputedStyle')
      .mockImplementation((elt) => {
        const inline = (elt as HTMLElement).getAttribute?.('style') || '';
        const pick = (prop: string) =>
          new RegExp(`${prop}:\\s*([^;]+)`).exec(inline)?.[1]?.trim() ?? '';
        return {
          rowGap: pick('row-gap') || pick('gap'),
          paddingBottom: pick('padding-bottom'),
        } as unknown as CSSStyleDeclaration;
      });
  });

  afterEach(() => {
    gcsSpy.mockRestore();
    document.body.innerHTML = '';
  });

  test('stays unconstrained when the table region is not in the DOM', () => {
    render(<Probe />);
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
    render(<Probe />);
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
    render(<Probe />);
    // 850 - 700 - 93 → below the 400px floor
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
    render(<Probe />);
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
    render(<Probe enabled={false} />);
    expect(lastHeight).toBeUndefined();
  });

  test('re-measures on window resize', () => {
    const { wrapper } = mountFixture({
      wrapperTop: 300,
      footerHeight: 53,
      rowGap: '24px',
      paddingBottom: '16px',
      innerHeight: 900,
    });
    render(<Probe />);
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
    const { rerender } = render(<Probe />);
    expect(lastHeight).toBe(507);

    act(() => {
      // filter chips wrap the toolbar taller → wrapper moves down 130px
      wrapper!.getBoundingClientRect = () => ZERO_RECT(430);
    });
    rerender(<Probe />);
    // 900 - 430 - 93 = 377 → still room, re-capped
    expect(lastHeight).toBe(377);

    act(() => {
      // an extreme reshuffle leaves too little room
      wrapper!.getBoundingClientRect = () => ZERO_RECT(650);
    });
    rerender(<Probe />);
    // 900 - 650 - 93 → below the floor → unconstrained, page scrolls naturally
    expect(lastHeight).toBeUndefined();
  });
});

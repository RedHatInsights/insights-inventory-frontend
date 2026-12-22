import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';

const MIN_VIEWPORT_ROOM = 200;

const SELECTORS = {
  section: '.ins-c-systems-view-section--viewport-bounded',
  scrollWrapper: '.pf-v6-c-scroll-outer-wrapper',
  footer: '[data-ouia-component-id="systems-view-footer"]',
} as const;

// Viewport coordinates move whenever the page is scrolled — by the user or
// by the console chrome (PatternFly's .pf-v6-c-page__main ancestor scrolls
// instead of the document). Measurements normalize through the scrolling
// ancestor's scrollTop so the cap is scroll-position-independent.
const findScrollingAncestor = (start: Element): Element => {
  let el: Element | null = start.parentElement;
  while (el && el !== document.documentElement) {
    if (el.scrollHeight > el.clientHeight) {
      const { overflowY } = getComputedStyle(el);
      if (overflowY === 'auto' || overflowY === 'scroll') {
        return el;
      }
    }
    el = el.parentElement;
  }
  return document.documentElement;
};

export function useTableViewportHeight(
  enabled: boolean,
  containerRef: RefObject<HTMLElement | null>,
): number | undefined {
  const [viewportHeight, setViewportHeight] = useState<number | undefined>(
    undefined,
  );

  // Elements discovered by the latest measure; the ResizeObserver attaches to
  // these so chrome-driven layout changes (masthead, banners) re-measure even
  // without a window resize or a SystemsView render.
  const sectionRef = useRef<Element | null>(null);
  const scrollerRef = useRef<Element | null>(null);
  const observerRef = useRef<ResizeObserver | null>(null);
  const observedRef = useRef<Set<Element> | null>(null);

  const measure = useCallback(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }
    // Scope every query to this SystemsView's own subtree so sibling tables
    // (e.g. a federated consumer page) cannot feed us their geometry.
    const section = container.querySelector(SELECTORS.section);
    const scrollWrapper = section?.querySelector(SELECTORS.scrollWrapper);
    const footer = section?.querySelector(SELECTORS.footer);
    if (!section || !scrollWrapper || !footer) {
      sectionRef.current = null;
      scrollerRef.current = null;
      return;
    }

    const scroller = findScrollingAncestor(section);
    sectionRef.current = section;
    scrollerRef.current = scroller;

    const wrapperRect = scrollWrapper.getBoundingClientRect();
    const footerRect = footer.getBoundingClientRect();
    const sectionStyle = getComputedStyle(section);

    // Normalize the wrapper top to a scrolled-to-top frame: whatever scroll
    // position the measurement happens to catch is subtracted back out.
    const wrapperTop = wrapperRect.top + scroller.scrollTop;

    const rowGap = parseFloat(sectionStyle.rowGap || sectionStyle.gap || '');
    const belowExtras =
      rowGap +
      footerRect.height +
      (parseFloat(sectionStyle.paddingBottom) || 0);

    const available = window.innerHeight - wrapperTop - belowExtras;

    if (
      !Number.isFinite(available) ||
      !Number.isFinite(belowExtras) ||
      belowExtras <= 0 ||
      available < MIN_VIEWPORT_ROOM
    ) {
      setViewportHeight(undefined);
      return;
    }
    setViewportHeight(Math.round(available));
  }, [containerRef]);

  // Attach the observer to the measured elements, idempotently — measure
  // runs on every render, so elements appearing later (the table replaces
  // the loading skeleton) get observed as soon as they exist.
  const observeTargets = useCallback(() => {
    const observer = observerRef.current;
    const observed = observedRef.current;
    if (!observer || !observed) {
      return;
    }
    for (const el of [sectionRef.current, scrollerRef.current]) {
      if (el && !observed.has(el)) {
        observer.observe(el);
        observed.add(el);
      }
    }
  }, []);

  useLayoutEffect(() => {
    if (enabled) {
      measure();
      observeTargets();
    }
  });

  useEffect(() => {
    if (!enabled) {
      return;
    }
    window.addEventListener('resize', measure);
    if (typeof ResizeObserver === 'undefined') {
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(() => measure());
    observerRef.current = observer;
    observedRef.current = new Set();
    // The first measure ran in the layout effect before this observer
    // existed; attach the already-discovered targets now.
    observeTargets();
    return () => {
      window.removeEventListener('resize', measure);
      observer.disconnect();
      observerRef.current = null;
      observedRef.current = null;
    };
  }, [enabled, measure, observeTargets]);

  return viewportHeight;
}

export default useTableViewportHeight;

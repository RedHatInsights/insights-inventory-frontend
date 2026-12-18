import { useCallback, useEffect, useLayoutEffect, useState } from 'react';

const MIN_VIEWPORT_ROOM = 200;

const SELECTORS = {
  section: '.ins-c-systems-view-section--viewport-bounded',
  scrollWrapper:
    '.ins-c-systems-view-section--viewport-bounded .pf-v6-c-scroll-outer-wrapper',
  footer:
    '.ins-c-systems-view-section--viewport-bounded [data-ouia-component-id="systems-view-footer"]',
} as const;

export function useTableViewportHeight(enabled: boolean): number | undefined {
  const [viewportHeight, setViewportHeight] = useState<number | undefined>(
    undefined,
  );

  const measure = useCallback(() => {
    const scrollWrapper = document.querySelector(SELECTORS.scrollWrapper);
    const footer = document.querySelector(SELECTORS.footer);
    const section = document.querySelector(SELECTORS.section);
    if (!scrollWrapper || !footer || !section) {
      return;
    }

    const wrapperRect = scrollWrapper.getBoundingClientRect();
    const footerRect = footer.getBoundingClientRect();
    const sectionStyle = getComputedStyle(section);

    const rowGap = parseFloat(sectionStyle.rowGap || sectionStyle.gap || '');
    const belowExtras =
      rowGap +
      footerRect.height +
      (parseFloat(sectionStyle.paddingBottom) || 0);

    const available = window.innerHeight - wrapperRect.top - belowExtras;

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
  }, []);

  useLayoutEffect(() => {
    if (enabled) {
      measure();
    }
  });

  useEffect(() => {
    if (!enabled) {
      return;
    }
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [enabled, measure]);

  return viewportHeight;
}

export default useTableViewportHeight;

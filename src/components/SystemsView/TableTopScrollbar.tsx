import React, {
  useEffect,
  useLayoutEffect,
  useCallback,
  useRef,
  useState,
} from 'react';

export interface TableTopScrollbarProps {
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  children: React.ReactNode;
}

export const TableTopScrollbar = ({
  scrollContainerRef,
  children,
}: TableTopScrollbarProps) => {
  const topBarRef = useRef<HTMLDivElement>(null);
  const [scrollbarHeight, setScrollbarHeight] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);
  const [barWidth, setBarWidth] = useState<number | undefined>(undefined);
  const [isOverflowing, setIsOverflowing] = useState(false);

  const measure = useCallback(() => {
    const scrollEl = scrollContainerRef.current;
    if (!scrollEl) {
      return;
    }
    setScrollbarHeight(scrollEl.offsetHeight - scrollEl.clientHeight);
    setContentWidth(scrollEl.scrollWidth);
    setBarWidth(scrollEl.clientWidth);
    setIsOverflowing(scrollEl.scrollWidth > scrollEl.clientWidth);
  }, [scrollContainerRef]);

  useLayoutEffect(() => {
    measure();
  });

  useEffect(() => {
    window.addEventListener('resize', measure);
    let resizeObserver: ResizeObserver | undefined;
    const scrollEl = scrollContainerRef.current;
    if (typeof ResizeObserver !== 'undefined' && scrollEl) {
      resizeObserver = new ResizeObserver(measure);
      resizeObserver.observe(scrollEl);
    }
    return () => {
      window.removeEventListener('resize', measure);
      resizeObserver?.disconnect();
    };
  }, [scrollContainerRef, measure]);

  useEffect(() => {
    const scrollEl = scrollContainerRef.current;
    const topEl = topBarRef.current;
    if (!scrollEl || !topEl) {
      return;
    }

    topEl.scrollLeft = Math.round(scrollEl.scrollLeft);

    let source: 'container' | 'bar' | null = null;
    let releaseHandle: ReturnType<typeof requestAnimationFrame> | null = null;

    const releaseLock = () => {
      if (releaseHandle !== null) {
        return;
      }
      if (typeof requestAnimationFrame === 'function') {
        releaseHandle = requestAnimationFrame(() => {
          releaseHandle = null;
          source = null;
        });
      } else {
        releaseHandle = setTimeout(() => {
          releaseHandle = null;
          source = null;
        }) as unknown as ReturnType<typeof requestAnimationFrame>;
      }
    };

    const mirror = (which: 'container' | 'bar') => () => {
      if (source !== null && source !== which) {
        return;
      }
      source = which;
      const from = which === 'container' ? scrollEl : topEl;
      const to = which === 'container' ? topEl : scrollEl;
      const next = Math.round(from.scrollLeft);
      if (to.scrollLeft !== next) {
        to.scrollLeft = next;
      }
      releaseLock();
    };

    const onContainerScroll = mirror('container');
    const onBarScroll = mirror('bar');
    scrollEl.addEventListener('scroll', onContainerScroll, { passive: true });
    topEl.addEventListener('scroll', onBarScroll, { passive: true });
    return () => {
      if (releaseHandle !== null) {
        if (typeof requestAnimationFrame === 'function') {
          cancelAnimationFrame(releaseHandle);
        } else {
          clearTimeout(
            releaseHandle as unknown as ReturnType<typeof setTimeout>,
          );
        }
      }
      scrollEl.removeEventListener('scroll', onContainerScroll);
      topEl.removeEventListener('scroll', onBarScroll);
    };
  }, [scrollContainerRef, isOverflowing]);

  if (!isOverflowing || scrollbarHeight === 0) {
    return <>{children}</>;
  }

  return (
    <>
      <div
        ref={topBarRef}
        aria-label="Scroll table horizontally"
        className="ins-c-systems-view-table-top-scrollbar"
        data-testid="table-top-scrollbar"
        tabIndex={-1}
        style={{ height: scrollbarHeight, width: barWidth }}
      >
        <div
          className="ins-c-systems-view-table-top-scrollbar__spacer"
          data-testid="table-top-scrollbar-spacer"
          style={{ width: contentWidth }}
        />
      </div>
      {children}
    </>
  );
};

export default TableTopScrollbar;

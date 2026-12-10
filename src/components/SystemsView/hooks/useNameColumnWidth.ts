import { useCallback, useEffect, useRef, useState } from 'react';

export const NAME_COLUMN_WIDTH_STORAGE_KEY =
  'ui.systems-view.name-column-width';

export const NAME_COLUMN_MIN_WIDTH_PX = 176;

const NAME_TH_SELECTOR = 'table.ins-c-systems-view-table thead th:nth-child(2)';

const readStoredWidth = (): number | undefined => {
  try {
    const stored = localStorage.getItem(NAME_COLUMN_WIDTH_STORAGE_KEY);
    const width = stored === null ? NaN : parseFloat(stored);
    return Number.isFinite(width) && width >= NAME_COLUMN_MIN_WIDTH_PX
      ? width
      : undefined;
  } catch {
    return undefined;
  }
};

const storeWidth = (width: number): void => {
  try {
    localStorage.setItem(
      NAME_COLUMN_WIDTH_STORAGE_KEY,
      String(Math.round(width)),
    );
  } catch {
    // Never fail an interaction over persistence.
  }
};

export interface UseNameColumnWidthResult {
  nameColumnWidth: number | undefined;
  onNameColumnResize: (width: number) => void;
}

export function useNameColumnWidth(enabled: boolean): UseNameColumnWidthResult {
  const [nameColumnWidth, setNameColumnWidth] = useState<number | undefined>(
    () => (enabled ? readStoredWidth() : undefined),
  );

  const isInteractingRef = useRef(false);
  const rafIdRef = useRef(0);

  const onNameColumnResize = useCallback((width: number) => {
    if (!Number.isFinite(width) || width <= 0) {
      return;
    }
    const clamped = Math.max(Math.round(width), NAME_COLUMN_MIN_WIDTH_PX);
    setNameColumnWidth(clamped);
    storeWidth(clamped);
  }, []);

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }

    const th = document.querySelector(NAME_TH_SELECTOR);
    if (!th) {
      return undefined;
    }

    const observer = new MutationObserver(() => {
      if (!isInteractingRef.current) {
        return;
      }
      if (rafIdRef.current) {
        return;
      }
      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = 0;
        const live = parseFloat((th as HTMLElement).style.minWidth || '');
        if (Number.isFinite(live) && live >= NAME_COLUMN_MIN_WIDTH_PX) {
          setNameColumnWidth(Math.round(live));
        }
      });
    });
    observer.observe(th, { attributes: true, attributeFilter: ['style'] });

    const startInteraction = () => {
      isInteractingRef.current = true;
    };
    const endInteraction = () => {
      isInteractingRef.current = false;
    };

    th.addEventListener('mousedown', startInteraction, { capture: true });
    th.addEventListener('touchstart', startInteraction, { capture: true });
    th.addEventListener('keydown', startInteraction, { capture: true });
    th.addEventListener('mouseup', endInteraction, { capture: true });
    th.addEventListener('touchend', endInteraction, { capture: true });
    th.addEventListener('keyup', endInteraction, { capture: true });

    return () => {
      observer.disconnect();
      th.removeEventListener('mousedown', startInteraction, { capture: true });
      th.removeEventListener('touchstart', startInteraction, { capture: true });
      th.removeEventListener('keydown', startInteraction, { capture: true });
      th.removeEventListener('mouseup', endInteraction, { capture: true });
      th.removeEventListener('touchend', endInteraction, { capture: true });
      th.removeEventListener('keyup', endInteraction, { capture: true });
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = 0;
      }
    };
  });

  return { nameColumnWidth, onNameColumnResize };
}

export default useNameColumnWidth;

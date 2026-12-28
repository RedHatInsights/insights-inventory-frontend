import { useCallback, useEffect, useRef, useState } from 'react';

export const NAME_COLUMN_WIDTH_STORAGE_KEY =
  'ui.systems-view.name-column-width';

export const NAME_COLUMN_MIN_WIDTH_PX = 176;

/**
 * The Name header is located by its resize handle's stable aria label rather
 * than by DOM position. The column is pinned to the leading position by
 * design (see SYSTEMS_VIEW_PINNED_COLUMN_KEYS in useColumns), so a positional
 * selector would work today — anchoring on identity keeps the hook correct
 * even if the leading columns ever change. The handle only renders while the
 * feature is enabled and only on the Name column, so its presence is the
 * identity signal itself.
 */
export const NAME_RESIZE_HANDLE_SELECTOR =
  'table.ins-c-systems-view-table button[aria-label="Resize name column"]';

const readStoredWidth = (): number | undefined => {
  try {
    const stored = localStorage.getItem(NAME_COLUMN_WIDTH_STORAGE_KEY);
    const width = stored === null ? NaN : parseFloat(stored);
    return Number.isFinite(width) && width >= NAME_COLUMN_MIN_WIDTH_PX
      ? width
      : undefined;
  } catch {
    // Storage unavailable (private mode etc.) — behave as never-resized.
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
  /**
   * The user-resized Name column width in px, or `undefined` when the column
   * has never been resized (its natural, content-driven layout is kept).
   */
  nameColumnWidth: number | undefined;
  /** Commit a new width from PF's `onResize` callback (clamped, persisted). */
  onNameColumnResize: (width: number) => void;
}

/**
 * Tracks the user-resized width of the sticky Name column for SystemsView
 * (InventoryViews), persisting it in localStorage across sessions.
 *
 * Remotely evaluated feature flags (Unleash) can arrive after the first
 * render, so the persisted width is (re)loaded whenever `enabled` turns true,
 * not only at mount.
 *
 * PatternFly's `DataViewTh` resize handle applies a live `min-width` to the
 * header cell only, and reports the final width via its `onResize` callback
 * after the pointer is released. Because the systems table is sized by
 * `max-content`, a shrinking min-width on the header alone would not shrink
 * the column (body cells keep it wide) — so this hook also mirrors those
 * live header mutations into state, which SystemsView passes to the body
 * cells as an explicit `width`, making the whole column follow the drag in
 * real time. Body cells then wrap (`breakWord`) once a width is set.
 *
 * Live mirroring is gated on pointer/keyboard interaction so that
 * DataViewTh's own one-time initial measurement (natural width on first
 * render) is NOT mistaken for a user resize. Interaction starts on the Name
 * header cell but can end anywhere — a drag frequently releases outside the
 * header — so the end-of-interaction listeners are document-level, mirroring
 * PatternFly's own document-level drag listeners.
 */
export function useNameColumnWidth(enabled: boolean): UseNameColumnWidthResult {
  const [nameColumnWidth, setNameColumnWidth] = useState<number | undefined>(
    undefined,
  );

  const isInteractingRef = useRef(false);
  const rafIdRef = useRef(0);

  // Load the persisted width whenever the feature is on; with async flags the
  // first render can still see `enabled === false`, so loading at mount only
  // would silently drop the user's saved width on every page load.
  useEffect(() => {
    if (enabled) {
      setNameColumnWidth(readStoredWidth());
    }
  }, [enabled]);

  const onNameColumnResize = useCallback(
    (width: number) => {
      // The handle is not rendered while the feature is off, but a race or a
      // half-flipped flag must not be able to touch the stored preference.
      if (!enabled) {
        return;
      }
      // PatternFly reports a width of 0 when the handle is clicked without any
      // drag movement (its drag tracker never ran) — that is not a resize, and
      // must not reset the user's column to the floor. Real drags are clamped
      // to `minWidth` by PatternFly during the move and can never report 0.
      if (!Number.isFinite(width) || width <= 0) {
        return;
      }
      const clamped = Math.max(Math.round(width), NAME_COLUMN_MIN_WIDTH_PX);
      setNameColumnWidth(clamped);
      storeWidth(clamped);
    },
    [enabled],
  );

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }

    const handle = document.querySelector(NAME_RESIZE_HANDLE_SELECTOR);
    const th = handle instanceof HTMLElement ? handle.closest('th') : null;
    if (!th) {
      return undefined;
    }

    // Mirror DataViewTh's live drag/keyboard writes of the header's inline
    // min-width into state (rAF-throttled) so body cells track the drag.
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
    // Release events go to the document: a drag often ends over another
    // element, and an interaction that never "ends" would let later header
    // style writes be mistaken for live resizes. Document capture also runs
    // before PatternFly's own (bubble-phase) document listeners.
    document.addEventListener('mouseup', endInteraction, { capture: true });
    document.addEventListener('touchend', endInteraction, { capture: true });
    document.addEventListener('keyup', endInteraction, { capture: true });

    return () => {
      observer.disconnect();
      th.removeEventListener('mousedown', startInteraction, { capture: true });
      th.removeEventListener('touchstart', startInteraction, {
        capture: true,
      });
      th.removeEventListener('keydown', startInteraction, { capture: true });
      document.removeEventListener('mouseup', endInteraction, {
        capture: true,
      });
      document.removeEventListener('touchend', endInteraction, {
        capture: true,
      });
      document.removeEventListener('keyup', endInteraction, { capture: true });
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = 0;
      }
    };
    // Re-attach on every render so a replaced header cell (column set
    // changes, remounts) is always observed. Cheap: two queries.
  });

  return { nameColumnWidth, onNameColumnResize };
}

export default useNameColumnWidth;

/**
 * Pan + zoom over an SVG viewBox, in the SVG's own coordinate space.
 *
 * No dependencies: wheel = zoom around the cursor, drag = pan, double-click = reset. The
 * hook owns the transient viewBox `{x, y, w, h}` and exposes handlers for the SVG element.
 * Fit-to-view is the default: state resets to the fit whenever `naturalWidth/naturalHeight`
 * change (a new area selects a differently-sized tree). Reduced-motion is a non-issue —
 * nothing animates; changes apply on the next frame.
 */

import { type RefObject, useCallback, useEffect, useRef, useState } from "react";

const MIN_SCALE = 1; // never zoom out beyond fit-to-view
const MAX_SCALE = 6; // enough to inspect a single hex up close
const WHEEL_STEP = 0.0015; // ~ 1.5% per notch — smooth, not jumpy

export type ViewBox = {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
};

export type PanZoom = {
  readonly viewBox: string;
  readonly onWheel: (event: WheelEvent) => void;
  readonly onPointerDown: (event: React.PointerEvent<SVGSVGElement>) => void;
  readonly onPointerMove: (event: React.PointerEvent<SVGSVGElement>) => void;
  readonly onPointerUp: (event: React.PointerEvent<SVGSVGElement>) => void;
  readonly onDoubleClick: () => void;
};

/**
 * `svgRef.current` is used to map a screen point to the SVG's user coordinates so the zoom
 * anchors under the cursor rather than at the corner.
 *
 * The natural box carries an ORIGIN, not just a size. A tree does not necessarily start at
 * (0,0): a later phase is authored far down the shared coordinate space, and assuming zero
 * made fit-to-view include every empty row above it.
 */
export const usePanZoom = (
  svgRef: RefObject<SVGSVGElement | null>,
  naturalX: number,
  naturalY: number,
  naturalWidth: number,
  naturalHeight: number,
): PanZoom => {
  const [vb, setVb] = useState<ViewBox>({
    x: naturalX,
    y: naturalY,
    w: naturalWidth,
    h: naturalHeight,
  });
  const dragging = useRef<{ x: number; y: number } | null>(null);
  const vbRef = useRef(vb);
  vbRef.current = vb;

  useEffect(() => {
    setVb({ x: naturalX, y: naturalY, w: naturalWidth, h: naturalHeight });
  }, [naturalX, naturalY, naturalWidth, naturalHeight]);

  // Non-passive wheel listener so preventDefault stops the page from scrolling.
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const handler = (event: WheelEvent) => {
      event.preventDefault();
      const rect = el.getBoundingClientRect();
      const cx = ((event.clientX - rect.left) / rect.width) * vbRef.current.w + vbRef.current.x;
      const cy = ((event.clientY - rect.top) / rect.height) * vbRef.current.h + vbRef.current.y;
      const factor = Math.exp(event.deltaY * WHEEL_STEP);
      const nextW = Math.min(
        naturalWidth / MIN_SCALE,
        Math.max(naturalWidth / MAX_SCALE, vbRef.current.w * factor),
      );
      const nextH = (nextW / vbRef.current.w) * vbRef.current.h;
      const nx = cx - ((event.clientX - rect.left) / rect.width) * nextW;
      const ny = cy - ((event.clientY - rect.top) / rect.height) * nextH;
      setVb(
        clampToBounds(
          { x: nx, y: ny, w: nextW, h: nextH },
          naturalX,
          naturalY,
          naturalWidth,
          naturalHeight,
        ),
      );
    };
    el.addEventListener("wheel", handler, { passive: false });
    return () => el.removeEventListener("wheel", handler);
  }, [svgRef, naturalX, naturalY, naturalWidth, naturalHeight]);

  const onPointerDown = useCallback((event: React.PointerEvent<SVGSVGElement>) => {
    // Ignore drags that start on an interactive child (node buttons keep their click).
    const target = event.target as Element;
    if (target.closest(".node") !== null) return;
    dragging.current = { x: event.clientX, y: event.clientY };
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
  }, []);

  const onPointerMove = useCallback(
    (event: React.PointerEvent<SVGSVGElement>) => {
      const drag = dragging.current;
      if (drag === null) return;
      const el = svgRef.current;
      if (el === null) return;
      const rect = el.getBoundingClientRect();
      const dx = ((event.clientX - drag.x) / rect.width) * vbRef.current.w;
      const dy = ((event.clientY - drag.y) / rect.height) * vbRef.current.h;
      dragging.current = { x: event.clientX, y: event.clientY };
      setVb(
        clampToBounds(
          {
            x: vbRef.current.x - dx,
            y: vbRef.current.y - dy,
            w: vbRef.current.w,
            h: vbRef.current.h,
          },
          naturalX,
          naturalY,
          naturalWidth,
          naturalHeight,
        ),
      );
    },
    [svgRef, naturalX, naturalY, naturalWidth, naturalHeight],
  );

  const onPointerUp = useCallback((event: React.PointerEvent<SVGSVGElement>) => {
    dragging.current = null;
    if ((event.currentTarget as Element).hasPointerCapture(event.pointerId)) {
      (event.currentTarget as Element).releasePointerCapture(event.pointerId);
    }
  }, []);

  const onDoubleClick = useCallback(() => {
    setVb({ x: naturalX, y: naturalY, w: naturalWidth, h: naturalHeight });
  }, [naturalX, naturalY, naturalWidth, naturalHeight]);

  return {
    viewBox: `${vb.x} ${vb.y} ${vb.w} ${vb.h}`,
    onWheel: () => undefined, // wheel is bound imperatively above; keep the prop for symmetry.
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onDoubleClick,
  };
};

/** Keep the viewport rectangle inside the natural bounds so pan cannot leave the tree. */
const clampToBounds = (
  vb: ViewBox,
  naturalX: number,
  naturalY: number,
  naturalW: number,
  naturalH: number,
): ViewBox => {
  const w = Math.min(vb.w, naturalW);
  const h = Math.min(vb.h, naturalH);
  const x = Math.max(naturalX, Math.min(vb.x, naturalX + naturalW - w));
  const y = Math.max(naturalY, Math.min(vb.y, naturalY + naturalH - h));
  return { x, y, w, h };
};

/**
 * Measures the fit-to-view zoom (canvas px / viewBox unit) actually applied to an SVG element,
 * so the caller can scale in-SVG geometry (hex radius, label font-size, etc.) inversely and
 * keep the rendered size stable across areas.
 *
 * Without this hook, a sparse tree (Japonés viewBox ≈ 660×550) hits a fit zoom of ~1.8x and
 * its hex renders at ~29 px, while a dense tree (Inglés viewBox ≈ 3000×2000) hits a zoom of
 * ~0.4x and its hex renders at ~7 px. Design-review round 7 flagged that as the biggest
 * inconsistency between screens.
 *
 * Returns 0 while the element is still unmeasured — callers should treat that as "no scale
 * information yet" and default to their static geometry.
 */

import { type RefObject, useEffect, useState } from "react";

export const useCanvasScale = (
  svgRef: RefObject<SVGSVGElement | null>,
  viewBoxWidth: number,
  viewBoxHeight: number,
): number => {
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const el = svgRef.current;
    if (el === null || viewBoxWidth === 0 || viewBoxHeight === 0) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      // preserveAspectRatio=xMidYMid meet → fit is the smaller of the two zoom factors.
      const zoomX = rect.width / viewBoxWidth;
      const zoomY = rect.height / viewBoxHeight;
      setScale(Math.min(zoomX, zoomY));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [svgRef, viewBoxWidth, viewBoxHeight]);

  return scale;
};

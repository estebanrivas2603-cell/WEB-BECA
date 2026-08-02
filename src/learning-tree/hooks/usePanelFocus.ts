import { type RefObject, useEffect, useRef } from "react";

/**
 * Focus management for a modeless side panel. When it opens, focus moves into the panel;
 * `Escape` closes it; on close focus returns to whatever was focused before it opened
 * (usually the node that triggered it), so keyboard users are never stranded.
 *
 * `onClose` is read through a ref so a fresh closure each render does not re-run the
 * effect and re-capture the panel itself as the "previously focused" element.
 */
export const usePanelFocus = (
  panelRef: RefObject<HTMLElement | null>,
  isOpen: boolean,
  onClose: () => void,
): void => {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previouslyFocused?.focus();
    };
  }, [isOpen, panelRef]);
};

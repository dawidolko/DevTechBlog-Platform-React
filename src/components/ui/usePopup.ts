/* Opens a popup in the top layer next to its button: keeps it on the screen, closes it on Escape, a click outside or a scroll of the page. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export function usePopup<A extends HTMLElement = HTMLButtonElement, P extends HTMLElement = HTMLDivElement>({ align = 'start', match = false }: { align?: 'start' | 'end'; match?: boolean } = {}) {
  const anchor = useRef<A>(null);
  const popup = useRef<P>(null);
  const [open, setOpen] = useState(false);

  const place = useCallback(() => {
    const a = anchor.current;
    const p = popup.current;
    if (!a || !p) return;
    const box = a.getBoundingClientRect();
    if (match) p.style.width = `${box.width}px`;
    p.style.maxHeight = '';
    const width = p.offsetWidth;
    const below = innerHeight - box.bottom - 16;
    const above = box.top - 16;
    const up = p.scrollHeight > below && above > below;
    p.style.maxHeight = `${Math.max(160, Math.min(up ? above : below, 460))}px`;
    // Lined up with the start of the button, or with its end where the list would leave the screen.
    const left = align === 'end' || box.left + width > innerWidth - 8 ? box.right - width : box.left;
    p.style.left = `${Math.max(8, Math.min(left, innerWidth - width - 8))}px`;
    p.style.top = up ? 'auto' : `${box.bottom + 6}px`;
    p.style.bottom = up ? `${innerHeight - box.top + 6}px` : 'auto';
  }, [align, match]);

  useLayoutEffect(() => {
    const p = popup.current;
    if (!open || !p) return;
    p.showPopover?.();
    place();
    return () => { if (p.isConnected) p.hidePopover?.(); };
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => {
      const target = event.target as Node;
      // Pressing plain text inside the popup moves the focus to the page's main area, which holds the popup: that is not leaving it.
      if (event.type === 'focusin' && target.contains(popup.current)) return;
      if (!popup.current?.contains(target) && !anchor.current?.contains(target)) setOpen(false);
    };
    const key = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      const target = anchor.current;
      (target?.matches('button,input') ? target : target?.querySelector<HTMLElement>('button,input'))?.focus();
    };
    addEventListener('pointerdown', outside, true);
    addEventListener('focusin', outside);
    addEventListener('keydown', key, true);
    addEventListener('resize', place);
    addEventListener('scroll', place, true);
    return () => {
      removeEventListener('pointerdown', outside, true);
      removeEventListener('focusin', outside);
      removeEventListener('keydown', key, true);
      removeEventListener('resize', place);
      removeEventListener('scroll', place, true);
    };
  }, [open, place]);

  return { anchor, popup, open, setOpen, place };
}

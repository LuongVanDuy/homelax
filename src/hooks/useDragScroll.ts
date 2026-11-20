import { useEffect, useRef, type RefObject } from 'react';

/** Distance in px a pointer must travel before a press counts as a drag (and its click is cancelled). */
const DRAG_THRESHOLD = 6;

/**
 * Lets a mouse drag a horizontal scroll container (touch and trackpads already scroll natively).
 * While dragging, scroll-snap is suspended so movement follows the cursor; on release the browser
 * snaps to the nearest item again. A drag past the threshold swallows the click that follows, so
 * dragging across a linked card does not open it.
 */
export function useDragScroll<T extends HTMLElement>(ref: RefObject<T | null>, { active = true }: { active?: boolean } = {}) {

  useEffect(() => {
    const element = ref.current;
    if (!element || !active) return;
    let startX = 0;
    let startScroll = 0;
    let pointerId: number | null = null;
    let moved = false;
    let snap = '';

    const down = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      pointerId = event.pointerId;
      startX = event.clientX;
      startScroll = element.scrollLeft;
      moved = false;
    };
    const move = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      const delta = event.clientX - startX;
      if (!moved) {
        if (Math.abs(delta) < DRAG_THRESHOLD) return;
        moved = true;
        snap = element.style.scrollSnapType;
        element.style.scrollSnapType = 'none';
        element.style.scrollBehavior = 'auto';
        element.style.cursor = 'grabbing';
        element.style.userSelect = 'none';
        try { element.setPointerCapture(event.pointerId); } catch { /* Pointer already released. */ }
      }
      element.scrollLeft = startScroll - delta;
    };
    const up = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      pointerId = null;
      if (!moved) return;
      if (element.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId);
      element.style.cursor = 'grab';
      element.style.userSelect = '';
      element.style.scrollBehavior = '';
      // Settle on the nearest item, then hand snapping back to CSS.
      const origin = element.getBoundingClientRect().left;
      let nearest = element.scrollLeft;
      let best = Infinity;
      for (const child of Array.from(element.children) as HTMLElement[]) {
        const offset = child.getBoundingClientRect().left - origin;
        if (Math.abs(offset) < best) { best = Math.abs(offset); nearest = element.scrollLeft + offset; }
      }
      element.scrollTo({ left: nearest, behavior: 'smooth' });
      window.setTimeout(() => { element.style.scrollSnapType = snap; }, 400);
    };
    const click = (event: MouseEvent) => {
      if (!moved) return;
      event.preventDefault();
      event.stopPropagation();
      moved = false;
    };
    const dragStart = (event: DragEvent) => event.preventDefault();

    element.addEventListener('pointerdown', down);
    element.addEventListener('pointermove', move);
    element.addEventListener('pointerup', up);
    element.addEventListener('pointercancel', up);
    element.addEventListener('click', click, true);
    element.addEventListener('dragstart', dragStart);
    element.style.cursor = 'grab';
    return () => {
      element.removeEventListener('pointerdown', down);
      element.removeEventListener('pointermove', move);
      element.removeEventListener('pointerup', up);
      element.removeEventListener('pointercancel', up);
      element.removeEventListener('click', click, true);
      element.removeEventListener('dragstart', dragStart);
      element.style.cursor = '';
    };
  }, [ref, active]);

}

/**
 * Advances a horizontal scroll container by one item every `interval` ms, wrapping to the start
 * after the last item. Pauses while hovered, focused, hidden, dragged, or when `paused` is true,
 * and never runs for visitors who prefer reduced motion.
 */
export function useAutoAdvance<T extends HTMLElement>(ref: RefObject<T | null>, { interval = 4500, paused = false, gap = 0 }: { interval?: number; paused?: boolean; gap?: number }) {
  const hold = useRef(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const pause = () => { hold.current = true; };
    const resume = () => { hold.current = false; };
    const blur = (event: FocusEvent) => { if (!element.contains(event.relatedTarget as Node | null)) resume(); };
    element.addEventListener('pointerenter', pause);
    element.addEventListener('pointerleave', resume);
    element.addEventListener('focusin', pause);
    element.addEventListener('focusout', blur);
    let touchTimer = 0;
    const touchEnd = () => { window.clearTimeout(touchTimer); touchTimer = window.setTimeout(resume, interval); };
    element.addEventListener('touchstart', pause, { passive: true });
    element.addEventListener('touchend', touchEnd, { passive: true });
    const timer = window.setInterval(() => {
      if (hold.current || document.visibilityState !== 'visible') return;
      const card = element.firstElementChild as HTMLElement | null;
      if (!card) return;
      const atEnd = element.scrollLeft + element.clientWidth >= element.scrollWidth - 4;
      element.scrollTo({ left: atEnd ? 0 : element.scrollLeft + card.offsetWidth + gap, behavior: 'smooth' });
    }, interval);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(touchTimer);
      element.removeEventListener('touchend', touchEnd);
      element.removeEventListener('pointerenter', pause);
      element.removeEventListener('pointerleave', resume);
      element.removeEventListener('focusin', pause);
      element.removeEventListener('focusout', blur);
      element.removeEventListener('touchstart', pause);
    };
  }, [ref, interval, paused, gap]);
}

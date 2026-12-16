// Browser enhancements only. Leave touch and horizontal trackpad gestures to
// the native scroller. All handlers stay inside this strip, away from the deck.
export function installStripNavigation(node: HTMLElement) {
  let drag: { id: number; x: number; left: number } | undefined;
  let dragged = false;

  const wheel = (event: WheelEvent) => {
    if (event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? node.clientWidth : 1;
    const previous = node.scrollLeft;
    node.scrollLeft += event.deltaY * unit;
    if (node.scrollLeft !== previous) event.preventDefault();
  };
  const down = (event: PointerEvent) => {
    dragged = false;
    if (event.pointerType !== 'mouse' || event.button !== 0 || node.scrollWidth <= node.clientWidth) return;
    drag = { id: event.pointerId, x: event.clientX, left: node.scrollLeft };
  };
  const move = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.id) return;
    if (!(event.buttons & 1)) { drag = undefined; return; }
    const dx = event.clientX - drag.x;
    if (!dragged) {
      if (Math.abs(dx) < 5) return;
      node.setPointerCapture(event.pointerId);
      dragged = true;
    }
    node.scrollLeft = drag.left - dx;
  };
  const end = () => { drag = undefined; };
  const click = (event: MouseEvent) => {
    // Never let a mouse drag activate a chip or swallow keyboard activation.
    if (dragged && event.detail) {
      event.preventDefault();
      event.stopPropagation();
    }
    dragged = false;
  };
  const keydown = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    const chips = Array.from(node.querySelectorAll<HTMLElement>('[role="button"]'));
    if (!chips.length) return;
    const index = chips.indexOf(event.target as HTMLElement);
    const last = chips.length - 1;
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? last :
      Math.min(last, Math.max(0, index + (event.key === 'ArrowLeft' ? -1 : 1)));
    event.preventDefault();
    chips[next].focus({ preventScroll: true });
    chips[next].scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };

  node.addEventListener('wheel', wheel, { passive: false });
  node.addEventListener('pointerdown', down);
  node.addEventListener('pointermove', move);
  node.addEventListener('pointerup', end);
  node.addEventListener('pointercancel', end);
  node.addEventListener('click', click, true);
  node.addEventListener('keydown', keydown);
  return () => {
    node.removeEventListener('wheel', wheel);
    node.removeEventListener('pointerdown', down);
    node.removeEventListener('pointermove', move);
    node.removeEventListener('pointerup', end);
    node.removeEventListener('pointercancel', end);
    node.removeEventListener('click', click, true);
    node.removeEventListener('keydown', keydown);
  };
}

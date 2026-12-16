import { installStripNavigation } from '../components/stripNavigation';

function mountStrip() {
  const listeners = new Map<string, (event: unknown) => void>();
  const chips = [0, 1, 2].map(() => ({ focus: jest.fn(), scrollIntoView: jest.fn() }));
  const node = {
    clientWidth: 240, scrollWidth: 640, scrollLeft: 0, setPointerCapture: jest.fn(),
    querySelectorAll: () => chips,
    addEventListener: (name: string, handler: (event: unknown) => void) => listeners.set(name, handler),
    removeEventListener: (name: string) => listeners.delete(name),
  };
  const unmount = installStripNavigation(node as unknown as HTMLElement);
  const emit = (type: string, fields: object) => {
    const event = { preventDefault: jest.fn(), stopPropagation: jest.fn(), ...fields };
    listeners.get(type)?.(event);
    return event;
  };
  return { node, chips, emit, unmount };
}

test('vertical wheel scrolls topics, preserving native trackpad and zoom gestures', () => {
  const { node, emit, unmount } = mountStrip();
  expect(emit('wheel', { deltaY: 3, deltaX: 0, deltaMode: 1 }).preventDefault).toHaveBeenCalled();
  expect(node.scrollLeft).toBe(48);
  emit('wheel', { deltaY: 20, deltaX: 50 });
  emit('wheel', { deltaY: 30, deltaX: 0, ctrlKey: true });
  unmount();
  emit('wheel', { deltaY: 50, deltaX: 0 });
  expect(node.scrollLeft).toBe(48);
});

test('touch stays native and a mouse drag never selects the chip on release', () => {
  const { node, emit } = mountStrip();
  const down = { pointerId: 3, button: 0, clientX: 100 };
  const move = { pointerId: 3, buttons: 1, clientX: 20 };
  emit('pointerdown', { ...down, pointerType: 'touch' });
  emit('pointermove', move);
  expect(node.setPointerCapture).not.toHaveBeenCalled();
  emit('pointerdown', { ...down, pointerType: 'mouse' });
  emit('pointermove', { ...move, clientX: 98 });
  expect(node.scrollLeft).toBe(0);
  emit('pointermove', move);
  expect(node.scrollLeft).toBe(80);
  emit('pointerup', {});
  expect(emit('click', { detail: 1 }).stopPropagation).toHaveBeenCalled();
  expect(emit('click', { detail: 1 }).stopPropagation).not.toHaveBeenCalled();
});

test.each([['Home', 0], ['End', 2], ['ArrowLeft', 0], ['ArrowRight', 2]] as const)(
  '%s reveals the focused chip without changing the active deck', (key, next) => {
    const { chips, emit } = mountStrip();
    emit('keydown', { key, target: chips[1] });
    expect(chips[next].focus).toHaveBeenCalled();
    expect(chips[next].scrollIntoView).toHaveBeenCalledWith({ block: 'nearest', inline: 'nearest' });
  });

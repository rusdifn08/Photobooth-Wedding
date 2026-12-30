const TRIGGER_KEYS = new Set([' ', 'Spacebar', 'Enter', 'AudioVolumeUp', 'PageDown']);

function isInteractiveElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') {
    return true;
  }
  return target.isContentEditable;
}

/**
 * Listens for Bluetooth / USB 2.4GHz wireless remote shutter clickers
 * (mapped to Space, Enter, AudioVolumeUp, or PageDown).
 */
export function attachRemoteClickerListener(onTrigger: () => void): () => void {
  if (typeof window === 'undefined') return () => {};

  const handler = (event: KeyboardEvent) => {
    if (event.repeat) return;
    if (!TRIGGER_KEYS.has(event.key)) return;
    if (isInteractiveElement(event.target)) return;
    event.preventDefault();
    onTrigger();
  };

  window.addEventListener('keydown', handler);
  return () => window.removeEventListener('keydown', handler);
}

interface WakeLockSentinelLike {
  released: boolean;
  release: () => Promise<void>;
  addEventListener: (type: 'release', listener: () => void) => void;
}

/**
 * Keeps kiosk screens awake during long wedding receptions.
 */
class WakeLockManager {
  private sentinel: WakeLockSentinelLike | null = null;
  private active = false;

  private readonly handleVisibilityChange = (): void => {
    if (this.active && document.visibilityState === 'visible') {
      void this.acquire();
    }
  };

  async acquire(): Promise<boolean> {
    this.active = true;
    if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) {
      return false;
    }

    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);

    try {
      const navWithWakeLock = navigator as unknown as {
        wakeLock: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
      };
      this.sentinel = await navWithWakeLock.wakeLock.request('screen');
      this.sentinel.addEventListener('release', () => {
        this.sentinel = null;
      });
      return true;
    } catch {
      return false;
    }
  }

  async release(): Promise<void> {
    this.active = false;
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    if (this.sentinel && !this.sentinel.released) {
      await this.sentinel.release().catch(() => undefined);
    }
    this.sentinel = null;
  }

  isLocked(): boolean {
    return this.sentinel !== null && !this.sentinel.released;
  }
}

export const wakeLockManager = new WakeLockManager();

export function enableKioskGestureGuards(): () => void {
  const preventContextMenu = (e: MouseEvent) => {
    e.preventDefault();
  };
  const preventPinchZoom = (e: TouchEvent) => {
    if (e.touches.length > 1) {
      e.preventDefault();
    }
  };

  document.addEventListener('contextmenu', preventContextMenu);
  document.addEventListener('touchmove', preventPinchZoom, { passive: false });

  return () => {
    document.removeEventListener('contextmenu', preventContextMenu);
    document.removeEventListener('touchmove', preventPinchZoom);
  };
}

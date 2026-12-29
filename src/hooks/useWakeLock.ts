import { useEffect, useState } from 'react';

export function useWakeLock() {
  const wakeLock = typeof navigator === 'undefined' ? undefined : navigator.wakeLock;
  const [enabled, setEnabled] = useState(false);
  const [active, setActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled || !wakeLock) return;

    let disposed = false;
    let pending = false;
    let lock: WakeLockSentinel | undefined;
    const onRelease = () => setActive(false);

    const acquire = async () => {
      if (pending || (lock && !lock.released) || document.visibilityState !== 'visible') return;
      pending = true;
      try {
        const next = await wakeLock.request('screen');
        if (disposed) {
          // The request may resolve after the toggle was turned off or the view unmounted.
          if (!next.released) await next.release();
          return;
        }
        lock = next;
        if (!next.released) {
          next.addEventListener('release', onRelease, { once: true });
          setActive(true);
        }
      } catch {
        if (!disposed && document.visibilityState === 'visible') {
          setEnabled(false);
          setActive(false);
          setError('Unable to keep the screen awake. Check your browser or battery saver settings and try again.');
        }
      } finally {
        pending = false;
      }
    };

    const onVisibilityChange = () => void acquire();
    void acquire();
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      disposed = true;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      lock?.removeEventListener('release', onRelease);
      if (lock && !lock.released) void lock.release().catch(() => {});
    };
  }, [enabled, wakeLock]);

  return {
    supported: Boolean(wakeLock),
    enabled,
    active: enabled && active,
    error,
    toggle: () => {
      setActive(false);
      setError(null);
      setEnabled((previous) => !previous);
    },
  };
}

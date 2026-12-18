import { useEffect, useRef } from 'react';

// Re-runs `fn` periodically and when the tab regains focus, so the dashboards
// always reflect the current database state (another user may have booked a slot).
export default function useAutoRefresh(fn, intervalMs = 15000) {
  const saved = useRef(fn);
  useEffect(() => {
    saved.current = fn;
  }, [fn]);

  useEffect(() => {
    const run = () => {
      if (document.visibilityState === 'visible') saved.current();
    };
    const timer = setInterval(run, intervalMs);
    document.addEventListener('visibilitychange', run);
    window.addEventListener('focus', run);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', run);
      window.removeEventListener('focus', run);
    };
  }, [intervalMs]);
}

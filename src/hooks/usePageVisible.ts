/**
 * usePageVisible
 *
 * Returns `true` when the browser tab is visible (document.visibilityState === 'visible'),
 * and `false` when it is hidden (minimised, covered, or background tab).
 *
 * Use this to pause polling, animations, or WebSocket work when the user
 * isn't actually looking at the page, which saves CPU, battery, and network.
 *
 * Example:
 *   const visible = usePageVisible();
 *   useEffect(() => {
 *     if (!visible) return;
 *     const id = setInterval(fetchData, 30_000);
 *     return () => clearInterval(id);
 *   }, [visible]);
 */
import { useEffect, useState } from 'react';

export function usePageVisible(): boolean {
  const [visible, setVisible] = useState(() => !document.hidden);

  useEffect(() => {
    const handler = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', handler);
    return () => document.removeEventListener('visibilitychange', handler);
  }, []);

  return visible;
}

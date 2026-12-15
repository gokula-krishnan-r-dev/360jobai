import { useEffect, useState } from 'react';

/**
 * Returns the current Date and re-renders the calling component every
 * `intervalMs` milliseconds (default: 5 minutes = 300 000 ms).
 *
 * Drop it into any component that displays relative timestamps such as
 * "2h ago" — the returned value is intentionally unused; its only purpose
 * is to trigger a re-render on schedule so timeAgo() recalculates.
 *
 * Usage:
 *   useNow();                        // 5-min default
 *   useNow(60_000);                  // 1-min override
 */
export function useNow(intervalMs = 300_000) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  return now;
}

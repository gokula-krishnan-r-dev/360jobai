/**
 * useVitalsPage — labels all web vital readings with the current page name.
 *
 * Usage: call once at the top of a page component.
 *   useVitalsPage('homepage');
 *   useVitalsPage('jobs');
 */
import { useEffect } from 'react';
import { setVitalsPage } from '@/lib/vitals';

export function useVitalsPage(pageName: string): void {
  useEffect(() => {
    setVitalsPage(pageName);
    // Reset to 'unknown' on unmount so leaked vitals aren't attributed
    // to a stale page label after navigation.
    return () => setVitalsPage('unknown');
  }, [pageName]);
}

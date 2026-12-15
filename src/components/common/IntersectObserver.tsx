import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Observer } from 'tailwindcss-intersect';

const IntersectObserver = () => {
  const location = useLocation();

  useEffect(() => {
    // On the very first render (initial page load) schedule via requestIdleCallback
    // so Observer.restart() never runs synchronously during paint and creates a
    // long task. On subsequent navigations the 100ms timeout is fine — the page
    // shell is already painted and interactive.
    let timer: ReturnType<typeof setTimeout> | number;
    const isFirstLoad = performance.now() < 2000;
    if (isFirstLoad && 'requestIdleCallback' in window) {
      timer = (window as any).requestIdleCallback(() => Observer.restart(), { timeout: 3000 });
    } else {
      timer = setTimeout(() => Observer.restart(), 100);
    }
    return () => {
      if (isFirstLoad && 'requestIdleCallback' in window) {
        (window as any).cancelIdleCallback(timer as number);
      } else {
        clearTimeout(timer as ReturnType<typeof setTimeout>);
      }
    };
  }, [location]);

  return null;
};

export default IntersectObserver;

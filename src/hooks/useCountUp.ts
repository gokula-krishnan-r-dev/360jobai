import { useEffect, useRef, useState } from 'react';

/**
 * useCountUp — animates a number from 0 → `end` once the ref element enters the viewport.
 *
 * @param end      Target number to count to
 * @param duration Animation duration in ms (default 1200)
 * @param enabled  Only start when true — pass !loading so we wait for real data
 */
export function useCountUp(end: number, duration = 1_200, enabled = true) {
  const ref         = useRef<Element | null>(null);
  const [value, setVal] = useState(0);
  const started     = useRef(false);

  useEffect(() => {
    if (!enabled || started.current) return;

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started.current) return;
        started.current = true;
        observer.disconnect();

        const startTime = performance.now();

        function tick(now: number) {
          const elapsed  = now - startTime;
          const progress = Math.min(elapsed / duration, 1);
          // ease-out cubic
          const eased    = 1 - Math.pow(1 - progress, 3);
          setVal(Math.round(eased * end));
          if (progress < 1) requestAnimationFrame(tick);
        }

        requestAnimationFrame(tick);
      },
      { threshold: 0.3 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [end, duration, enabled]);

  // Reset when data changes (e.g. loading completes with new value)
  useEffect(() => {
    if (!enabled) {
      started.current = false;
      setVal(0);
    }
  }, [enabled]);

  return { ref, value };
}

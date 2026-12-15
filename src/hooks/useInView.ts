import { useEffect, useRef, useState } from 'react';

/**
 * Returns a ref and a boolean indicating whether the element has ever
 * entered the viewport. Once true it stays true — this is intentional
 * so below-fold sections mount once and stay mounted.
 *
 * @param rootMargin  IntersectionObserver rootMargin (default "200px 0px")
 *                    — starts loading 200 px before the element enters view.
 */
export function useInView(rootMargin = '200px 0px'): [React.RefObject<HTMLDivElement | null>, boolean] {
  const ref = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;

    // Fallback: if IntersectionObserver is unavailable (old browsers), show immediately
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin, inView]);

  return [ref, inView];
}

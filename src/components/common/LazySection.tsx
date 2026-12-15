import React, { ReactNode, Suspense } from 'react';
import { useInView } from '@/hooks/useInView';

interface LazySectionProps {
  /** Minimum height placeholder shown before the section mounts.
   *  Prevents layout shift and gives the IntersectionObserver a target. */
  minHeight?: number | string;
  children: ReactNode;
  /** How far before the element enters the viewport to start loading.
   *  Default 300px — sections begin mounting before the user reaches them. */
  rootMargin?: string;
  fallback?: ReactNode;
}

/**
 * Defers mounting children until the placeholder div scrolls near the
 * viewport. Eliminates unnecessary DB fetches and component work for
 * sections the user hasn't scrolled to yet.
 */
export default function LazySection({ children, minHeight = 200, rootMargin = '300px', fallback }: LazySectionProps) {
  const [ref, inView] = useInView(rootMargin);
  const minHeightStyle = typeof minHeight === 'number' ? `${minHeight}px` : minHeight;

  // When no fallback is provided, show a transparent spacer that preserves
  // layout height without any visual spinner — section-specific skeletons are
  // passed via the `fallback` prop and look far better than a generic spinner.
  const suspenseFallback = fallback ?? (
    <div style={{ minHeight: minHeightStyle }} aria-hidden />
  );

  return (
    <div ref={ref} style={{ minHeight: inView ? undefined : minHeightStyle }} className="relative">
      {inView ? (
        <Suspense fallback={suspenseFallback}>
          {children}
        </Suspense>
      ) : null}
    </div>
  );
}

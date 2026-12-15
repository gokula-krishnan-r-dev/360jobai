import React, { useState } from 'react';
import { cn } from '@/lib/utils';

interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  /** Extra classes applied to the wrapper div */
  wrapperClassName?: string;
}

/**
 * Drop-in <img> replacement with:
 *  - loading="lazy"  — browser defers decode until near viewport
 *  - decoding="async" — off main thread decode, prevents jank
 *  - Blur-up placeholder — blurred background-color shimmer while loading
 *  - Fade-in on load   — smooth reveal once the image is decoded
 *
 * Usage:
 *   <LazyImage src={url} alt="Company logo" className="h-full w-full object-cover" />
 */
export default function LazyImage({ src, alt, className, wrapperClassName, style, ...rest }: LazyImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  return (
    <span
      className={cn('relative block overflow-hidden bg-muted', wrapperClassName)}
      aria-hidden={alt === '' ? true : undefined}
    >
      {/* Shimmer placeholder — visible until image loads or fails */}
      {!loaded && !error && (
        <span className="absolute inset-0 bg-muted animate-pulse transition-opacity duration-300 opacity-100" />
      )}
      
      {/* Fallback if image fails to load */}
      {error && (
        <span className="absolute inset-0 flex items-center justify-center bg-muted text-muted-foreground font-semibold text-lg">
          {alt ? alt.charAt(0).toUpperCase() : '?'}
        </span>
      )}

      {!error && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setError(true)}
          className={cn(
            'transition-opacity duration-500 w-full h-full object-cover',
            loaded ? 'opacity-100' : 'opacity-0',
            className
          )}
          style={style}
          {...rest}
        />
      )}
    </span>
  );
}

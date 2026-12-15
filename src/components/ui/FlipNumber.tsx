import React, { useEffect, useState } from 'react';

/**
 * FlipNumber — renders a formatted integer with a smooth CSS-based animation.
 *
 * Usage:
 *   <FlipNumber value={1234} className="text-white font-bold" />
 */
interface FlipNumberProps {
  value: number;
  className?: string;
  locale?: string;
}

export default function FlipNumber({ value, className = '', locale }: FlipNumberProps) {
  const formatted = value.toLocaleString(locale);
  const [displayValue, setDisplayValue] = useState(formatted);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    if (formatted !== displayValue) {
      setAnimating(true);
      const timer = setTimeout(() => {
        setDisplayValue(formatted);
        setAnimating(false);
      }, 150); // wait for fade out
      return () => clearTimeout(timer);
    }
  }, [formatted, displayValue]);

  return (
    <span
      className={`inline-flex items-center tabular-nums leading-none ${className} transition-opacity duration-150 ${animating ? 'opacity-0 -translate-y-1' : 'opacity-100 translate-y-0'}`}
      aria-label={formatted}
      style={{ transitionProperty: 'opacity, transform' }}
    >
      {displayValue}
    </span>
  );
}

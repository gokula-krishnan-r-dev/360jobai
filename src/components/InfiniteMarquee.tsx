import React, { useRef, useEffect } from 'react';

interface InfiniteMarqueeProps {
  children: React.ReactNode;
  speed?: number;       // pixels per second
  direction?: 'left' | 'right';
  gap?: number;         // gap in px between items
  className?: string;
  pauseOnHover?: boolean;
}

/**
 * Seamless infinite auto-scroll marquee using CSS animation.
 * Duplicates children once so the loop is truly seamless.
 */
export default function InfiniteMarquee({
  children,
  speed = 40,
  direction = 'left',
  gap = 24,
  className = '',
  pauseOnHover = true,
}: InfiniteMarqueeProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  // Re-compute duration whenever speed changes
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    // Duration = half the full track width (since we duplicate) / speed
    const halfWidth = track.scrollWidth / 2;
    const duration = halfWidth / speed;
    track.style.setProperty('--marquee-duration', `${duration}s`);
  }, [speed, children]);

  const animClass = direction === 'left' ? 'animate-marquee-left' : 'animate-marquee-right';

  return (
    <div
      className={`overflow-hidden w-full ${className}`}
      style={{ maskImage: 'linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)' }}
    >
      <div
        ref={trackRef}
        className={`flex w-max ${pauseOnHover ? 'hover:[animation-play-state:paused]' : ''} ${animClass}`}
        style={{ gap: `${gap}px` }}
      >
        {/* Original + duplicate for seamless loop */}
        <div className="flex shrink-0" style={{ gap: `${gap}px` }}>{children}</div>
        <div className="flex shrink-0" style={{ gap: `${gap}px` }}>{children}</div>
      </div>
    </div>
  );
}

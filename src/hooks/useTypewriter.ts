import { useEffect, useRef, useState } from 'react';

interface Options {
  words: string[];
  /** ms to type each character */
  typeSpeed?: number;
  /** ms to delete each character */
  deleteSpeed?: number;
  /** ms to pause after fully typing a word */
  pauseAfterType?: number;
  /** ms to pause after fully deleting a word */
  pauseAfterDelete?: number;
}

/**
 * Returns the current visible string produced by a typewriter loop
 * cycling through the provided `words` array.
 */
export function useTypewriter({
  words,
  typeSpeed = 70,
  deleteSpeed = 40,
  pauseAfterType = 1800,
  pauseAfterDelete = 400,
}: Options): string {
  const [display, setDisplay] = useState('');
  const wordIndex  = useRef(0);
  const charIndex  = useRef(0);
  const deleting   = useRef(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    const tick = () => {
      const current = words[wordIndex.current];

      if (!deleting.current) {
        // Typing forward
        charIndex.current += 1;
        setDisplay(current.slice(0, charIndex.current));

        if (charIndex.current === current.length) {
          // Finished typing — pause then start deleting
          deleting.current = true;
          timeoutRef.current = setTimeout(tick, pauseAfterType);
          return;
        }
        timeoutRef.current = setTimeout(tick, typeSpeed);
      } else {
        // Deleting backward
        charIndex.current -= 1;
        setDisplay(current.slice(0, charIndex.current));

        if (charIndex.current === 0) {
          // Finished deleting — advance to next word then pause
          deleting.current = false;
          wordIndex.current = (wordIndex.current + 1) % words.length;
          timeoutRef.current = setTimeout(tick, pauseAfterDelete);
          return;
        }
        timeoutRef.current = setTimeout(tick, deleteSpeed);
      }
    };

    timeoutRef.current = setTimeout(tick, typeSpeed);
    return () => clearTimeout(timeoutRef.current);
  // words array identity is stable (defined outside component); no need to re-run
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return display;
}

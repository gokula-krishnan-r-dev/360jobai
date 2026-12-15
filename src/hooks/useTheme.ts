import { useEffect, useState } from 'react';

/**
 * Persisted dark/light theme toggle + independent grayscale (eye-comfort) mode.
 * Dark is the default (`:root` CSS vars). Toggling adds `.light` to <html>.
 * Grayscale adds `.grayscale-mode` to <html>, independent of colour theme.
 */
export function useTheme() {
  const [isLight, setIsLight] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const stored = localStorage.getItem('360jobai-theme');
    if (stored) return stored === 'light';
    return document.documentElement.classList.contains('light');
  });

  const [isGrayscale, setIsGrayscale] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('360jobai-grayscale') === 'true';
  });

  useEffect(() => {
    if (isLight) {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
      localStorage.setItem('360jobai-theme', 'light');
    } else {
      document.documentElement.classList.remove('light');
      document.documentElement.classList.remove('dark');
      localStorage.setItem('360jobai-theme', 'dark');
    }
  }, [isLight]);

  useEffect(() => {
    if (isGrayscale) {
      document.documentElement.classList.add('grayscale-mode');
      localStorage.setItem('360jobai-grayscale', 'true');
    } else {
      document.documentElement.classList.remove('grayscale-mode');
      localStorage.setItem('360jobai-grayscale', 'false');
    }
  }, [isGrayscale]);

  const toggle = () => setIsLight(prev => !prev);
  const toggleGrayscale = () => setIsGrayscale(prev => !prev);
  return { isLight, toggle, isGrayscale, toggleGrayscale };
}

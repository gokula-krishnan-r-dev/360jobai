/**
 * Web Vitals → Sentry reporter for 360JobAI
 *
 * Collects all Core Web Vitals (LCP, CLS, INP) plus diagnostic metrics
 * (FCP, TTFB) using the web-vitals library and sends each measurement to
 * Sentry as a custom transaction event — without requiring BrowserTracing
 * integration (which would re-introduce the null-dispatcher crash).
 *
 * Usage:
 *   import { initVitals } from '@/lib/vitals';
 *   initVitals();   // call once after Sentry.init()
 *
 * Per-page labels:
 *   import { useVitalsPage } from '@/lib/vitals';
 *   // inside a React component:
 *   useVitalsPage('homepage');
 */

import { onCLS, onFCP, onINP, onLCP, onTTFB } from 'web-vitals';
import type { Metric } from 'web-vitals';

// ── Types ─────────────────────────────────────────────────────────────────

export type VitalName = 'LCP' | 'CLS' | 'INP' | 'FCP' | 'TTFB';

export interface VitalReading {
  name: VitalName;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  page: string;
  navigationType: string;
}

// ── Rating thresholds (Google CWV thresholds) ─────────────────────────────

const THRESHOLDS: Record<VitalName, [number, number]> = {
  LCP:  [2500,  4000],   // ms
  CLS:  [0.1,   0.25],   // unitless
  INP:  [200,   500],    // ms
  FCP:  [1800,  3000],   // ms
  TTFB: [800,   1800],   // ms
};

function getRating(name: VitalName, value: number): VitalReading['rating'] {
  const [good, poor] = THRESHOLDS[name];
  if (value <= good) return 'good';
  if (value <= poor) return 'needs-improvement';
  return 'poor';
}

// ── Unit mapping for Sentry measurement protocol ─────────────────────────

const UNITS: Record<VitalName, string> = {
  LCP:  'millisecond',
  CLS:  'none',
  INP:  'millisecond',
  FCP:  'millisecond',
  TTFB: 'millisecond',
};

// ── Page label store (updated by useVitalsPage hook) ─────────────────────

let currentPage = 'unknown';
const pageLoadStart = typeof performance !== 'undefined' ? performance.now() : 0;

/** Call from a page component to label vitals with the correct page name */
export function setVitalsPage(name: string): void {
  currentPage = name;
}

// ── Core reporter ─────────────────────────────────────────────────────────

function report(metric: Metric): void {
  const name = metric.name as VitalName;
  const value = metric.value;
  const rating = getRating(name, value);
  const page = currentPage;
  const unit = UNITS[name];

  const reading: VitalReading = {
    name,
    value,
    rating,
    page,
    navigationType: metric.navigationType ?? 'navigate',
  };

  // ── Dev logging only — Sentry reporting removed to prevent duplicate-React crash ──
  if (import.meta.env.DEV) {
    const color = rating === 'good' ? '#22c55e' : rating === 'needs-improvement' ? '#f59e0b' : '#ef4444';
    console.log(
      `%c[Web Vital] ${name}`,
      `color:${color};font-weight:700`,
      `${value.toFixed(name === 'CLS' ? 4 : 0)}${unit === 'millisecond' ? 'ms' : ''}`,
      `(${rating})`,
      `— page: ${page}`,
    );
  }
}

// ── Public API ────────────────────────────────────────────────────────────

let initialised = false;

/**
 * Register all web vital observers. Call once after Sentry.init().
 * Safe to call multiple times — subsequent calls are no-ops.
 */
export function initVitals(): void {
  if (initialised) return;
  initialised = true;

  // reportAllChanges: true ensures we capture every update, not just the
  // final value. Useful for long sessions where LCP / CLS change over time.
  onLCP(report,  { reportAllChanges: false });
  onCLS(report,  { reportAllChanges: true  });
  onINP(report,  { reportAllChanges: false });
  onFCP(report);
  onTTFB(report);
}

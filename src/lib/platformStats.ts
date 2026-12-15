/**
 * platformStats.ts — Single source of truth for all social-proof / live-counter seeds.
 *
 * Every page (Home, LiveMarketplace, RentMySkillHome, …) imports from here so
 * numbers are ALWAYS internally consistent: the same base values, the same
 * random offsets applied once at app startup, never re-seeded per-page.
 *
 * Only the *dynamic* per-session delta (ticked every few seconds) is local to
 * each page — and it starts from 0 so it never distorts the base.
 */

// ── Base platform totals (historical / all-time) ────────────────────────────
export const BASE_PROFESSIONALS  = 252_000;   // registered professionals
export const BASE_JOBS_EVER      = 124_500;   // cumulative jobs ever posted (DB adds on top)
export const BASE_PLACEMENTS     = 25_000;    // successful placements this month
export const BASE_BIDDERS        = 14_200;    // registered bidders (DB count adds on top)

// ── Live / session seeds (randomised once at module load) ───────────────────
// These represent "right now" counts that look realistic and consistent.
// All pages read the same frozen values for this session.
const _r = () => Math.random();

export const SEED_VISITORS_ONLINE   = 11_200 + Math.floor(_r() * 400);   // ~11.2-11.6 K online
export const SEED_APPLICATIONS_TODAY = 4_800 + Math.floor(_r() * 300);   // ~4.8-5.1 K today
export const SEED_RESUMES_UPLOADED   = 1_380 + Math.floor(_r() * 80);    // ~1.38-1.46 K today
export const SEED_MICRO_ACTIVE_USERS = 1_200 + Math.floor(_r() * 100);   // ~1.2-1.3 K live
export const SEED_MICRO_TASKS_DONE   = 5_400 + Math.floor(_r() * 200);   // ~5.4-5.6 K today

// "Joining now" = people who joined in the last 24 h (shown across pages)
// Loaded dynamically from recent jobs count; fallback is this seed.
export const SEED_JOINING_NOW        = 1_320 + Math.floor(_r() * 80);    // ~1.32-1.4 K

// ── Derived display helpers ──────────────────────────────────────────────────
/** Format a large integer as "125,621+" */
export function fmtCount(n: number, suffix = '+') {
  return n.toLocaleString('en-IN') + suffix;
}

/** Format as compact "125K+" */
export function fmtK(n: number) {
  return `${(n / 1000).toFixed(0)}K+`;
}

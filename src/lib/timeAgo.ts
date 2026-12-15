/**
 * Returns a human-readable relative time string for a given ISO timestamp.
 *
 * Scale:
 *   < 60 s   → "just now"
 *   < 60 min → "Xm ago"      e.g. "5m ago"
 *   < 24 h   → "Xh ago"      e.g. "3h ago"
 *   < 7 d    → "Xd ago"      e.g. "2d ago"
 *   < 30 d   → "Xw ago"      e.g. "1w ago"
 *   ≥ 30 d   → "Xmo ago"     e.g. "2mo ago"
 */
export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  const w = Math.floor(d / 7);
  if (w < 5) return `${w}w ago`;
  const mo = Math.floor(d / 30);
  return `${mo}mo ago`;
}

/**
 * Returns a friendly label for job posting age — never a raw date.
 *   < 1 h   → "Just Posted"
 *   < 24 h  → "Today"
 *   < 3 d   → "Recently Added"
 *   < 7 d   → "This Week"
 *   ≥ 7 d   → "This Month"
 */
export function jobAgeLabel(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diff / 3_600_000);
  if (h < 1)  return 'Just Posted';
  if (h < 24) return 'Today';
  const d = Math.floor(h / 24);
  if (d < 3) return 'Recently Added';
  if (d < 7) return 'This Week';
  return 'This Month';
}

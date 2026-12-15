// Referral milestone badge definitions and computation

export interface BadgeDef {
  id: string;
  emoji: string;
  label: string;
  description: string;
  /** Rarity affects border/glow styling */
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export const ALL_BADGES: BadgeDef[] = [
  {
    id: 'first_click',
    emoji: '🌱',
    label: 'First Step',
    description: 'Shared your referral link for the first time',
    rarity: 'common',
  },
  {
    id: 'first_app',
    emoji: '🤝',
    label: 'Connector',
    description: 'A referral resulted in their first job application',
    rarity: 'common',
  },
  {
    id: 'launch_pad',
    emoji: '🚀',
    label: 'Launch Pad',
    description: 'Reached 25 total referral link clicks',
    rarity: 'rare',
  },
  {
    id: 'five_apps',
    emoji: '🔥',
    label: 'On Fire',
    description: 'Generated 5 job applications through referrals',
    rarity: 'rare',
  },
  {
    id: 'ten_apps',
    emoji: '💎',
    label: 'Diamond Referrer',
    description: 'Generated 10 job applications through referrals',
    rarity: 'epic',
  },
  {
    id: 'twenty_apps',
    emoji: '🏆',
    label: 'Champion',
    description: 'Generated 20 job applications through referrals',
    rarity: 'epic',
  },
  {
    id: 'top_referrer',
    emoji: '👑',
    label: 'Top Referrer',
    description: 'Ranked #1 on the monthly referral leaderboard',
    rarity: 'legendary',
  },
];

export interface BadgeStats {
  totalClicks: number;
  totalApplications: number;
  rank?: number;
}

/** Returns only earned badge IDs based on current stats */
export function computeEarnedBadgeIds(stats: BadgeStats): string[] {
  const earned: string[] = [];
  if (stats.totalClicks >= 1)   earned.push('first_click');
  if (stats.totalApplications >= 1)  earned.push('first_app');
  if (stats.totalClicks >= 25)  earned.push('launch_pad');
  if (stats.totalApplications >= 5)  earned.push('five_apps');
  if (stats.totalApplications >= 10) earned.push('ten_apps');
  if (stats.totalApplications >= 20) earned.push('twenty_apps');
  if (stats.rank === 1)         earned.push('top_referrer');
  return earned;
}

/** Returns earned BadgeDef objects */
export function computeEarnedBadges(stats: BadgeStats): BadgeDef[] {
  const ids = new Set(computeEarnedBadgeIds(stats));
  return ALL_BADGES.filter(b => ids.has(b.id));
}

/** Tailwind classes by rarity for the badge card border/glow */
export const RARITY_STYLES: Record<BadgeDef['rarity'], { border: string; bg: string; glow: string }> = {
  common:    { border: 'border-border',           bg: 'bg-muted/30',       glow: '' },
  rare:      { border: 'border-blue-400/50',      bg: 'bg-blue-400/5',     glow: 'shadow-[0_0_8px_0_rgba(96,165,250,0.3)]' },
  epic:      { border: 'border-violet-400/50',    bg: 'bg-violet-400/5',   glow: 'shadow-[0_0_10px_0_rgba(167,139,250,0.35)]' },
  legendary: { border: 'border-amber-400/60',     bg: 'bg-amber-400/5',    glow: 'shadow-[0_0_12px_0_rgba(251,191,36,0.4)]' },
};

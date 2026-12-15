// Shared AI match score utilities used by FreelanceMarketplace and LiveBidFeed

export function computeMatchScore(requiredSkills: string[], freelancerSkills: string[]): number {
  if (!requiredSkills.length || !freelancerSkills.length) return 0;
  const normalise = (s: string) => s.toLowerCase().trim();
  const freelancerSet = new Set(freelancerSkills.map(normalise));
  const matched = requiredSkills.filter(s => freelancerSet.has(normalise(s))).length;
  return Math.round((matched / requiredSkills.length) * 100);
}

export type MatchLevel = { label: string; color: string; bg: string; ring: string };

export function matchLevel(score: number): MatchLevel {
  if (score >= 90) return { label: 'Top Match',  color: 'text-emerald-700 dark:text-emerald-400', bg: 'bg-emerald-500/15', ring: 'ring-emerald-500/40' };
  if (score >= 70) return { label: 'Good Match', color: 'text-primary',                           bg: 'bg-primary/10',    ring: 'ring-primary/30'    };
  if (score >= 50) return { label: 'Partial',    color: 'text-amber-600 dark:text-amber-400',     bg: 'bg-amber-500/10',  ring: 'ring-amber-500/30'  };
  return              { label: 'Low Match',  color: 'text-muted-foreground',                  bg: 'bg-muted',         ring: 'ring-border'        };
}

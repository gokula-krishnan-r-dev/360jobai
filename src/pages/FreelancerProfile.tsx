import React, { useEffect, useState } from 'react';
import { useVitalsPage } from '@/hooks/useVitalsPage';
import { useParams, Link, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layouts/MainLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import PageMeta from '@/components/common/PageMeta';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import {
  getFreelancerPublicProfile,
  getFreelancerPublicBids,
  getPortfolioItems,
} from '@/lib/api';
import type { Profile, FreelanceBid, PortfolioItem } from '@/types/types';
import { useAuth } from '@/contexts/AuthContext';
import {
  MapPin, Star, Clock, IndianRupee, Briefcase, Tag,
  ExternalLink, Award, CheckCircle, AlertCircle, Globe,
  ChevronRight, Users, Calendar, ArrowLeft,
} from 'lucide-react';

// ── Helpers ────────────────────────────────────────────────────────────────

function fmtBudget(min: number, max: number) {
  const f = (n: number) => n >= 1000 ? `₹${(n / 1000).toFixed(0)}k` : `₹${n}`;
  if (min && max) return `${f(min)} – ${f(max)}`;
  if (min) return `${f(min)}+`;
  return `up to ${f(max)}`;
}

function memberSince(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

const AVAILABILITY_CONFIG = {
  available:    { label: 'Available for Work',  color: 'bg-success' },
  open_to_work: { label: 'Open to Opportunities', color: 'bg-primary' },
  busy:         { label: 'Currently Busy',       color: 'bg-warning' },
};

const BID_STATUS_VARIANT: Record<string, 'default' | 'secondary' | 'outline'> = {
  awarded:  'default',
  pending:  'secondary',
  rejected: 'outline',
};

// ── Skeleton ───────────────────────────────────────────────────────────────

function ProfileSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-40 w-full bg-muted rounded-xl" />
      <div className="flex gap-4 items-end px-6 -mt-12">
        <Skeleton className="h-24 w-24 rounded-full shrink-0 bg-muted" />
        <div className="space-y-2 pb-2 flex-1">
          <Skeleton className="h-6 w-48 bg-muted" />
          <Skeleton className="h-4 w-64 bg-muted" />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 px-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-28 bg-muted rounded-xl" />
        ))}
      </div>
    </div>
  );
}

// ── Portfolio Card ─────────────────────────────────────────────────────────

function PortfolioCard({ item }: { item: PortfolioItem }) {
  return (
    <Card className="border border-border overflow-hidden group hover:border-primary/40 hover:shadow-hover transition-all">
      {item.image_url && (
        <div className="aspect-video w-full overflow-hidden bg-muted">
          <img
            src={item.image_url}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h4 className="font-semibold text-sm text-foreground line-clamp-1">{item.title}</h4>
          {item.url && (
            <a href={item.url} target="_blank" rel="noopener noreferrer" className="shrink-0 text-primary hover:text-primary/80">
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
        {item.description && (
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2 text-pretty">{item.description}</p>
        )}
      </CardContent>
    </Card>
  );
}

// ── Bid Row ────────────────────────────────────────────────────────────────

function BidRow({ bid }: { bid: FreelanceBid }) {
  const project = bid.freelance_projects;
  return (
    <div className="flex items-center gap-3 py-3 border-b border-border last:border-0 group">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary text-xs font-bold">
        {(project?.category || 'W')[0]}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">{project?.title || 'Project'}</p>
        <p className="text-xs text-muted-foreground flex items-center gap-2 mt-0.5">
          <span className="flex items-center gap-1">
            <IndianRupee className="h-3 w-3" />{bid.proposed_price.toLocaleString('en-IN')}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />{bid.delivery_days}d delivery
          </span>
          {project?.category && <Badge variant="outline" className="text-[10px] py-0">{project.category}</Badge>}
        </p>
      </div>
      <div className="shrink-0 flex items-center gap-2">
        <Badge variant={BID_STATUS_VARIANT[bid.status] ?? 'outline'} className="capitalize text-xs">
          {bid.status}
        </Badge>
        {project && (
          <Link to={`/freelance/${project.id}`} className="opacity-0 group-hover:opacity-100 transition-opacity">
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </Link>
        )}
      </div>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────

export default function FreelancerProfilePage() {
  useVitalsPage('freelancer-profile');
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [profile,   setProfile]   = useState<Profile | null>(null);
  const [bids,      setBids]      = useState<FreelanceBid[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [notFound,  setNotFound]  = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([
      getFreelancerPublicProfile(id),
      getFreelancerPublicBids(id),
      getPortfolioItems(id),
    ]).then(([p, b, pf]) => {
      if (!p) { setNotFound(true); setLoading(false); return; }
      setProfile(p);
      setBids(b);
      setPortfolio(pf);
      setLoading(false);
    }).catch(() => { setNotFound(true); setLoading(false); });
  }, [id]);

  const isOwn = user?.id === id;

  // Compute stats
  const totalBids   = bids.length;
  const awardedBids = bids.filter(b => b.status === 'awarded').length;
  const winRate     = totalBids > 0 ? Math.round((awardedBids / totalBids) * 100) : 0;
  const avail       = profile?.availability
    ? AVAILABILITY_CONFIG[profile.availability] ?? null
    : null;

  if (loading) {
    return (
      <MainLayout>
        <div className="mx-auto max-w-5xl px-4 md:px-6 py-8">
          <ProfileSkeleton />
        </div>
      </MainLayout>
    );
  }

  if (notFound || !profile) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4 text-center px-4">
          <AlertCircle className="h-12 w-12 text-muted-foreground/30" />
          <p className="text-xl font-semibold">Freelancer not found</p>
          <p className="text-sm text-muted-foreground">This profile doesn't exist or has been removed.</p>
          <Link to="/freelance">
            <Button variant="outline" size="sm">Browse Projects</Button>
          </Link>
        </div>
      </MainLayout>
    );
  }

  const displayName = profile.full_name || 'Freelancer';
  const initials    = displayName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

  return (
    <MainLayout>
      <div className="mx-auto max-w-5xl px-4 md:px-6 py-8 space-y-6">
        <PageMeta
          title={`${displayName} — Freelancer Profile | 360JobAI`}
          description={`View ${displayName}'s freelancer profile on 360JobAI. Skills, portfolio, bid history, and availability for hire.`}
          keywords={`freelancer India, hire freelancer, ${displayName}, freelance developer India, 360JobAI freelancer`}
        />
        {/* Back button */}
        <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-foreground -ml-1" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>

        {/* Hero card */}
        <Card className="border border-border overflow-hidden">
          {/* Banner */}
          <div className="h-36 md:h-44 w-full bg-gradient-primary relative overflow-hidden">
            <div
              className="absolute inset-0 opacity-10"
              style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '28px 28px' }}
            />
          </div>

          <CardContent className="px-6 pb-6">
            {/* Avatar row */}
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 -mt-12 mb-4">
              <div className="flex items-end gap-4">
                <div className="relative h-24 w-24 shrink-0 rounded-full border-4 border-card bg-primary/10 overflow-hidden flex items-center justify-center text-primary font-bold text-2xl shadow-md">
                  {profile.avatar_url
                    ? <img src={profile.avatar_url} alt={displayName} className="w-full h-full object-cover" />
                    : initials}
                  {avail && (
                    <span className={`absolute bottom-1 right-1 h-4 w-4 rounded-full border-2 border-card ${avail.color}`} />
                  )}
                </div>
                <div className="pb-1">
                  <h1 className="text-xl md:text-2xl font-bold text-balance">{displayName}</h1>
                  {profile.headline && (
                    <p className="text-sm text-muted-foreground mt-0.5">{profile.headline}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 flex-wrap md:pb-1">
                {isOwn && (
                  <Link to="/profile">
                    <Button variant="outline" size="sm" className="gap-1.5">Edit Profile</Button>
                  </Link>
                )}
                {!isOwn && (
                  <Link to={`/freelance?hireId=${profile.id}`}>
                    <Button size="sm" className="gap-1.5 bg-accent text-accent-foreground hover:bg-accent/90">
                      <Briefcase className="h-3.5 w-3.5" /> Hire Me
                    </Button>
                  </Link>
                )}
              </div>
            </div>

            {/* Meta chips */}
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
              {profile.location && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-primary/60 shrink-0" />{profile.location}
                </span>
              )}
              {profile.hourly_rate && (
                <span className="flex items-center gap-1.5">
                  <IndianRupee className="h-3.5 w-3.5 text-primary/60 shrink-0" />{profile.hourly_rate}/hr
                </span>
              )}
              {profile.experience_years > 0 && (
                <span className="flex items-center gap-1.5">
                  <Star className="h-3.5 w-3.5 text-primary/60 shrink-0" />{profile.experience_years} yrs experience
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-primary/60 shrink-0" />
                Member since {memberSince(profile.created_at)}
              </span>
              {avail && (
                <span className="flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full shrink-0 ${avail.color}`} />
                  {avail.label}
                </span>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Stats row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { icon: <Briefcase className="h-4 w-4 text-primary" />, value: totalBids,    label: 'Total Bids' },
            { icon: <Award      className="h-4 w-4 text-primary" />, value: awardedBids, label: 'Projects Won' },
            { icon: <CheckCircle className="h-4 w-4 text-primary" />, value: `${winRate}%`, label: 'Win Rate' },
          ].map(s => (
            <Card key={s.label} className="border border-border">
              <CardContent className="p-4 text-center space-y-1">
                <div className="flex justify-center">{s.icon}</div>
                <p className="text-xl font-bold tabular-nums">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* Left column */}
          <div className="space-y-6">

            {/* About */}
            {profile.bio && (
              <Card className="border border-border">
                <CardContent className="p-5 space-y-2">
                  <h2 className="font-semibold text-sm flex items-center gap-2">
                    <Globe className="h-4 w-4 text-primary" /> About
                  </h2>
                  <Separator />
                  <p className="text-sm text-muted-foreground leading-relaxed text-pretty">{profile.bio}</p>
                </CardContent>
              </Card>
            )}

            {/* Skills */}
            {profile.skills?.length > 0 && (
              <Card className="border border-border">
                <CardContent className="p-5 space-y-3">
                  <h2 className="font-semibold text-sm flex items-center gap-2">
                    <Tag className="h-4 w-4 text-primary" /> Skills
                  </h2>
                  <Separator />
                  <div className="flex flex-wrap gap-2">
                    {profile.skills.map(s => (
                      <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Desired role */}
            {profile.desired_role && (
              <Card className="border border-border">
                <CardContent className="p-5 space-y-3">
                  <h2 className="font-semibold text-sm flex items-center gap-2">
                    <Users className="h-4 w-4 text-primary" /> Looking For
                  </h2>
                  <Separator />
                  <p className="text-sm text-muted-foreground">{profile.desired_role}</p>
                  {(profile.desired_salary_min || profile.desired_salary_max) && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <IndianRupee className="h-3 w-3" />
                      {fmtBudget(profile.desired_salary_min ?? 0, profile.desired_salary_max ?? 0)}/yr
                    </p>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right column (wider) */}
          <div className="md:col-span-2 space-y-6">

            {/* Portfolio */}
            {portfolio.length > 0 && (
              <Card className="border border-border">
                <CardContent className="p-5 space-y-4">
                  <h2 className="font-semibold text-sm flex items-center gap-2">
                    <ExternalLink className="h-4 w-4 text-primary" /> Portfolio
                    <span className="ml-auto text-xs font-normal text-muted-foreground">{portfolio.length} items</span>
                  </h2>
                  <Separator />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {portfolio.map(item => (
                      <PortfolioCard key={item.id} item={item} />
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Bid history */}
            {bids.length > 0 && (
              <Card className="border border-border">
                <CardContent className="p-5 space-y-3">
                  <h2 className="font-semibold text-sm flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-primary" /> Bid History
                    <span className="ml-auto text-xs font-normal text-muted-foreground">{bids.length} bids</span>
                  </h2>
                  <Separator />
                  <div>
                    {bids.slice(0, 10).map(bid => (
                      <BidRow key={bid.id} bid={bid} />
                    ))}
                    {bids.length > 10 && (
                      <p className="text-xs text-center text-muted-foreground pt-3">
                        +{bids.length - 10} more bids
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Empty state when no portfolio or bids */}
            {portfolio.length === 0 && bids.length === 0 && (
              <Card className="border border-border">
                <CardContent className="py-16 text-center space-y-3">
                  <Briefcase className="h-10 w-10 mx-auto text-muted-foreground/20" />
                  <p className="font-medium text-foreground">No work history yet</p>
                  <p className="text-sm text-muted-foreground">
                    {isOwn
                      ? 'Add portfolio items and start bidding on projects to build your profile.'
                      : 'This freelancer hasn\'t added portfolio items yet.'}
                  </p>
                  {isOwn && (
                    <Link to="/profile">
                      <Button size="sm" className="mt-2">Complete Your Profile</Button>
                    </Link>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

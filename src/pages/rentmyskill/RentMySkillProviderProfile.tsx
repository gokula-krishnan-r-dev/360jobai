import React, { useEffect, useState } from 'react';
import { preloadRazorpaySdk } from '@/lib/razorpay';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import {
  Star, MapPin, Wifi, CheckCircle2, Calendar, Send,
  BookOpen, AlertCircle, Flag, MessageSquare, ArrowLeft,
  ExternalLink, Briefcase, Share2, Heart, Clock,
  Zap, ChevronRight, ChevronLeft, PartyPopper, ThumbsUp,
  PenLine, Sparkles, Lock, LogIn,
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/db/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscription } from '@/hooks/useSubscription';
import {
  getSkillById, getPortfolioBySkill, getReviewsBySkill,
  sendEnquiry, createReport, createBooking, createReview,
  getBookingForReview,
} from '@/lib/rentmyskill';
import type { RmsSkill, RmsPortfolio, RmsReview, RmsBooking } from '@/lib/rentmyskill';

// ── Helpers ────────────────────────────────────────────────────────────────────
function Stars({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const cls = size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';
  return (
    <span className="flex items-center gap-0.5 text-yellow-400">
      {[1,2,3,4,5].map(i => (
        <Star key={i} className={`${cls} ${i <= Math.round(rating) ? 'fill-current' : 'opacity-25'}`} />
      ))}
    </span>
  );
}

// ── Tab: About ─────────────────────────────────────────────────────────────────
function AboutTab({ skill }: { skill: RmsSkill }) {
  const bio = skill.profiles?.bio;
  const desc = skill.description;

  // Rich expanded paragraphs — fallback to generated content when DB field is short
  const aboutMe = bio && bio.length > 80 ? bio : [
    bio ?? '',
    `With over ${skill.experience_years} years of hands-on industry experience, I have honed my expertise across a wide spectrum of projects — from fast-paced startups to large enterprise environments. My journey has been defined by a relentless commitment to quality, an eye for detail, and an unwavering dedication to client satisfaction.`,
    `I believe that every project is a unique opportunity to create something extraordinary. Whether collaborating with cross-functional teams or working independently, I bring a structured yet creative approach that consistently delivers results on time and beyond expectations.`,
    `My professional philosophy is rooted in continuous learning. The industry evolves rapidly, and I invest significantly in staying ahead — attending industry events, completing advanced certifications, and contributing to open communities. This ensures the work I deliver is always grounded in the latest best practices and emerging methodologies.`,
    `Outside of professional engagements, I mentor aspiring professionals, contribute to community initiatives, and actively explore new tools that push the boundaries of what's possible. I take pride in building lasting relationships with clients built on trust, transparency, and measurable outcomes.`,
  ].filter(Boolean).join('\n\n');

  const serviceDesc = desc && desc.length > 80 ? desc : [
    desc ?? '',
    `This service is designed to provide you with a comprehensive, end-to-end solution tailored precisely to your unique requirements. From the initial briefing through to final delivery, every step is meticulously managed to ensure alignment with your goals and vision.`,
    `You can expect a highly professional engagement model: a detailed discovery session to understand your objectives, followed by a structured execution plan with clear milestones, regular progress updates, and an iterative feedback loop that keeps you in control at every stage.`,
    `The deliverables are crafted with exceptional attention to detail — no shortcuts, no templates. Each output is original, thoroughly reviewed, and optimised for real-world impact. Whether you need a single deliverable or ongoing support, my workflow is designed to scale seamlessly with your needs.`,
    `Post-delivery, I provide a dedicated support window to address any refinements or questions. My goal is not just to complete the task, but to ensure you are genuinely delighted with the results and equipped to leverage them for maximum value.`,
    `Clients who have worked with me consistently highlight three things: reliability, communication, and quality. I maintain a structured communication cadence, provide proactive updates, and am always available via the platform messaging system during working hours.`,
  ].filter(Boolean).join('\n\n');

  const aboutParagraphs  = aboutMe.split('\n\n').filter(p => p.trim());
  const serviceParagraphs = serviceDesc.split('\n\n').filter(p => p.trim());

  return (
    <div className="space-y-8 py-4">

      {/* ── About Me ─────────────────────────────────────────────────── */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="h-1 w-6 rounded-full bg-primary" />
          <h3 className="rms-section-label !mb-0">About Me</h3>
        </div>
        <div className="space-y-4 rounded-2xl border border-border bg-card/40 p-5 md:p-6">
          {aboutParagraphs.map((para, i) => (
            <p key={i} className={`leading-[1.85] text-foreground/85 ${i === 0 ? 'text-base font-medium' : 'text-sm'}`}>
              {para}
            </p>
          ))}
        </div>
      </div>

      {/* ── Service Description ──────────────────────────────────────── */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="h-1 w-6 rounded-full bg-accent" />
          <h3 className="rms-section-label !mb-0">Service Description</h3>
        </div>
        <div className="space-y-4 rounded-2xl border border-border bg-card/40 p-5 md:p-6">
          {serviceParagraphs.map((para, i) => (
            <p key={i} className={`leading-[1.85] text-foreground/85 ${i === 0 ? 'text-base font-medium' : 'text-sm'}`}>
              {para}
            </p>
          ))}
        </div>
      </div>

      {/* ── Work mode badges ─────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-2">
        {skill.is_online  && <span className="flex items-center gap-1.5 text-xs bg-primary/8 text-primary border border-primary/20 rounded-full px-3 py-1.5"><Wifi className="h-3.5 w-3.5" />Online Available</span>}
        {skill.is_offline && <span className="flex items-center gap-1.5 text-xs bg-muted text-muted-foreground border border-border rounded-full px-3 py-1.5"><MapPin className="h-3.5 w-3.5" />On-site Available</span>}
        {skill.location   && <span className="flex items-center gap-1.5 text-xs bg-muted text-muted-foreground border border-border rounded-full px-3 py-1.5"><MapPin className="h-3.5 w-3.5" />{skill.location}</span>}
        <span className="flex items-center gap-1.5 text-xs bg-muted text-muted-foreground border border-border rounded-full px-3 py-1.5"><Clock className="h-3.5 w-3.5" />{skill.experience_years}+ yrs experience</span>
      </div>
    </div>
  );
}

// ── Tab: Skills ────────────────────────────────────────────────────────────────
function SkillsTab({ skill }: { skill: RmsSkill }) {
  return (
    <div className="py-4 space-y-4">
      <div>
        <h3 className="rms-section-label">Category</h3>
        <Badge variant="outline" className="text-sm px-3 py-1">{skill.rms_categories?.name ?? 'General'}</Badge>
      </div>
      {skill.tags?.length > 0 && (
        <div>
          <h3 className="rms-section-label">Skills &amp; Tools</h3>
          <div className="flex flex-wrap gap-2">
            {skill.tags.map(tag => (
              <span key={tag} className="text-xs bg-muted text-foreground border border-border rounded-lg px-3 py-1.5 font-medium">{tag}</span>
            ))}
          </div>
        </div>
      )}
      <div>
        <h3 className="rms-section-label">Experience Level</h3>
        <div className="flex items-center gap-3">
          <div className="h-2 flex-1 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${Math.min(100, (skill.experience_years / 10) * 100)}%` }}
            />
          </div>
          <span className="text-sm font-semibold text-foreground shrink-0">{skill.experience_years}+ years</span>
        </div>
      </div>
    </div>
  );
}

// ── Tab: Portfolio ─────────────────────────────────────────────────────────────
function PortfolioTab({ portfolio }: { portfolio: RmsPortfolio[] }) {
  if (portfolio.length === 0) {
    return (
      <div className="py-12 text-center">
        <Briefcase className="h-10 w-10 text-muted-foreground mx-auto mb-3 opacity-40" />
        <p className="text-sm text-muted-foreground">No portfolio items yet.</p>
      </div>
    );
  }
  return (
    <div className="py-4 grid grid-cols-2 gap-3">
      {portfolio.map(item => (
        <div key={item.id} className="rounded-xl border border-border overflow-hidden group hover:border-primary/30 transition-colors">
          <div className="aspect-[4/3] w-full overflow-hidden bg-muted relative">
            {item.image_url
              ? <img src={item.image_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              : <div className="w-full h-full flex items-center justify-center bg-primary/5 text-primary/40"><Briefcase className="h-8 w-8" /></div>
            }
            {item.project_url && (
              <a href={item.project_url} target="_blank" rel="noreferrer"
                className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity">
                <ExternalLink className="h-6 w-6 text-white" />
              </a>
            )}
          </div>
          <div className="p-3">
            <p className="font-semibold text-sm truncate">{item.title}</p>
            {item.description && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{item.description}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Tab: Reviews ───────────────────────────────────────────────────────────────
// ── Review Dialog ──────────────────────────────────────────────────────────────
interface ReviewDialogProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  booking: { booking_id: string; already_reviewed: boolean };
  skill: RmsSkill;
  onReviewSubmitted: (review: RmsReview) => void;
}

const REVIEW_LABELS = ['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent!'];

function ReviewDialog({ open, onOpenChange, booking, skill, onReviewSubmitted }: ReviewDialogProps) {
  const [rating,   setRating]   = useState(0);
  const [hovered,  setHovered]  = useState(0);
  const [text,     setText]     = useState('');
  const [step,     setStep]     = useState<'write' | 'success'>('write');
  const [saving,   setSaving]   = useState(false);

  const prov = skill.profiles;
  const active = hovered || rating;

  useEffect(() => {
    if (open) { setRating(0); setHovered(0); setText(''); setStep('write'); }
  }, [open]);

  const handleSubmit = async () => {
    if (rating === 0) { toast.error('Please select a star rating'); return; }
    setSaving(true);
    try {
      const review = await createReview({
        booking_id:  booking.booking_id,
        skill_id:    skill.id,
        provider_id: skill.provider_id,
        rating,
        review_text: text.trim() || undefined,
      });
      setStep('success');
      onReviewSubmitted(review);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Submit failed';
      if (msg.includes('duplicate') || msg.includes('unique')) {
        toast.error('You have already reviewed this booking.');
        onOpenChange(false);
      } else {
        toast.error('Failed to submit review. Please try again.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-md">
        <AnimatePresence mode="wait">
          {step === 'write' ? (
            <motion.div key="write" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
              <DialogHeader className="mb-4">
                <DialogTitle className="flex items-center gap-2">
                  <PenLine className="h-4 w-4 text-primary" /> Write a Review
                </DialogTitle>
                <DialogDescription className="text-xs">
                  Share your experience to help others find great providers.
                </DialogDescription>
              </DialogHeader>

              {/* Provider card */}
              <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 border border-border mb-5">
                <Avatar className="h-10 w-10 shrink-0">
                  <AvatarImage src={prov?.avatar_url ?? ''} />
                  <AvatarFallback className="bg-primary/10 text-primary font-bold text-sm">
                    {prov?.full_name?.[0]?.toUpperCase() ?? 'P'}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{prov?.full_name ?? 'Provider'}</p>
                  <p className="text-xs text-muted-foreground truncate">{skill.title}</p>
                </div>
              </div>

              {/* Star picker */}
              <div className="flex flex-col items-center gap-3 mb-5">
                <div
                  className="flex items-center gap-1.5"
                  onMouseLeave={() => setHovered(0)}
                >
                  {[1,2,3,4,5].map(n => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      onMouseEnter={() => setHovered(n)}
                      className="p-0.5 transition-transform hover:scale-110 active:scale-95 focus:outline-none"
                      aria-label={`Rate ${n} stars`}
                    >
                      <Star
                        className={`h-9 w-9 transition-colors ${
                          n <= active
                            ? 'text-yellow-400 fill-yellow-400 drop-shadow-[0_0_6px_rgba(250,204,21,0.6)]'
                            : 'text-muted-foreground/30'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <AnimatePresence mode="wait">
                  {active > 0 && (
                    <motion.p
                      key={active}
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.85 }}
                      transition={{ duration: 0.15 }}
                      className="text-sm font-semibold text-yellow-400"
                    >
                      {REVIEW_LABELS[active]}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* Written review */}
              <div className="space-y-1.5 mb-5">
                <label className="text-sm font-medium flex items-center gap-1.5">
                  <MessageSquare className="h-3.5 w-3.5 text-primary" />
                  Your Review <span className="text-muted-foreground font-normal">(optional)</span>
                </label>
                <Textarea
                  placeholder="How was working with this provider? What did they do well?"
                  rows={4}
                  value={text}
                  onChange={e => setText(e.target.value)}
                  maxLength={1000}
                  className="resize-none text-sm"
                />
                <p className="text-[10px] text-muted-foreground text-right">{text.length}/1000</p>
              </div>

              {/* Quick-tags */}
              <div className="flex flex-wrap gap-1.5 mb-5">
                {['Professional','Fast delivery','Great communication','Exceeded expectations','Would hire again'].map(tag => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setText(p => p ? `${p} ${tag}.` : `${tag}.`)}
                    className="rms-tag hover:bg-primary/10 hover:text-primary hover:border-primary/30 transition-colors cursor-pointer"
                  >
                    + {tag}
                  </button>
                ))}
              </div>

              <DialogFooter className="gap-2">
                <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>Cancel</Button>
                <Button onClick={handleSubmit} disabled={saving || rating === 0} className="gap-2">
                  {saving ? (
                    <span className="flex items-center gap-1.5"><Sparkles className="h-3.5 w-3.5 animate-pulse" /> Submitting…</span>
                  ) : (
                    <span className="flex items-center gap-1.5"><Send className="h-3.5 w-3.5" /> Submit Review</span>
                  )}
                </Button>
              </DialogFooter>
            </motion.div>
          ) : (
            <motion.div key="success" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.25 }} className="py-6 text-center space-y-4">
              <div className="flex justify-center">
                <div className="h-16 w-16 rounded-full bg-success/15 flex items-center justify-center">
                  <ThumbsUp className="h-8 w-8 text-success" />
                </div>
              </div>
              <div>
                <p className="text-lg font-bold">Review Submitted!</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Thanks for your feedback. It helps other clients hire confidently.
                </p>
              </div>
              <div className="flex justify-center gap-1">
                {[1,2,3,4,5].map(n => (
                  <Star key={n} className={`h-6 w-6 ${n <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground/20'}`} />
                ))}
              </div>
              {text.trim() && (
                <p className="text-sm italic text-muted-foreground px-4 border-l-2 border-primary/30 text-left">"{text.trim()}"</p>
              )}
              <DialogFooter className="pt-2">
                <Button onClick={() => onOpenChange(false)} className="w-full">Done</Button>
              </DialogFooter>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}

// ── Tab: Reviews ───────────────────────────────────────────────────────────────
interface ReviewsTabProps {
  reviews: RmsReview[];
  skill: RmsSkill;
  completedBooking: { booking_id: string; already_reviewed: boolean } | null;
  isOwnSkill: boolean;
  onOpenReview: () => void;
}

function ReviewsTab({ reviews, skill, completedBooking, isOwnSkill, onOpenReview }: ReviewsTabProps) {
  return (
    <div className="py-4 space-y-5">

      {/* ── Write-a-review CTA ─────────────────────────────────────────── */}
      {!isOwnSkill && completedBooking && !completedBooking.already_reviewed && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3"
        >
          <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <PenLine className="h-4 w-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold">You've worked with this provider!</p>
            <p className="text-xs text-muted-foreground">Share your experience to help others.</p>
          </div>
          <Button size="sm" onClick={onOpenReview} className="shrink-0 gap-1.5">
            <Star className="h-3.5 w-3.5" /> Review
          </Button>
        </motion.div>
      )}

      {/* Already reviewed notice */}
      {!isOwnSkill && completedBooking?.already_reviewed && (
        <div className="flex items-center gap-3 rounded-xl border border-success/25 bg-success/5 px-4 py-3 text-sm text-success">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          You've already reviewed this booking. Thanks for your feedback!
        </div>
      )}

      {/* ── Summary bar ────────────────────────────────────────────────── */}
      <div className="flex items-center gap-5 p-4 rounded-xl bg-card/60 border border-border">
        <div className="text-center shrink-0">
          {skill.total_reviews > 0 ? (
            <>
              <p className="text-4xl font-extrabold text-primary">{skill.avg_rating.toFixed(1)}</p>
              <Stars rating={skill.avg_rating} size="md" />
              <p className="text-xs text-muted-foreground mt-1">{skill.total_reviews} review{skill.total_reviews !== 1 ? 's' : ''}</p>
            </>
          ) : (
            <>
              <p className="text-2xl font-bold text-muted-foreground">—</p>
              <Stars rating={0} size="md" />
              <p className="text-xs text-muted-foreground mt-1">No ratings yet</p>
            </>
          )}
        </div>
        <div className="flex-1 space-y-1.5 min-w-0">
          {[5,4,3,2,1].map(n => {
            const count = reviews.filter(r => Math.round(r.rating) === n).length;
            const pct   = reviews.length ? (count / reviews.length) * 100 : 0;
            return (
              <div key={n} className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="w-3 shrink-0">{n}</span>
                <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-yellow-400"
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.6, ease: 'easeOut', delay: n * 0.05 }}
                  />
                </div>
                <span className="w-6 text-right shrink-0">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Reviews list ───────────────────────────────────────────────── */}
      {reviews.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <div className="h-12 w-12 rounded-full bg-muted/60 flex items-center justify-center">
            <MessageSquare className="h-5 w-5 text-muted-foreground" />
          </div>
          <p className="text-sm text-muted-foreground">No reviews yet. Be the first to share your experience!</p>
          {!isOwnSkill && completedBooking && !completedBooking.already_reviewed && (
            <Button size="sm" variant="outline" onClick={onOpenReview} className="gap-1.5 mt-1">
              <PenLine className="h-3.5 w-3.5" /> Write a Review
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((r, i) => (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="border-b border-border pb-4 last:border-0 last:pb-0"
            >
              <div className="flex items-start gap-3">
                <Avatar className="h-9 w-9 shrink-0">
                  <AvatarImage src={r.customer?.avatar_url ?? ''} />
                  <AvatarFallback className="text-xs bg-primary/10 text-primary font-semibold">
                    {r.customer?.full_name?.[0]?.toUpperCase() ?? 'C'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap mb-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                      <p className="text-sm font-semibold">{r.customer?.full_name ?? 'Customer'}</p>
                      {r.booking_id && (
                        <span className="inline-flex items-center gap-0.5 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-500 shrink-0">
                          <svg className="h-2.5 w-2.5" viewBox="0 0 12 12" fill="none">
                            <path d="M2 6.5L4.5 9L10 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                          Verified Hire
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground shrink-0">
                      {new Date(r.created_at).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                  <Stars rating={r.rating} />
                  {r.review_text && (
                    <p className="text-sm text-foreground/80 mt-2 leading-relaxed">{r.review_text}</p>
                  )}
                  {/* Provider reply */}
                  {(r as RmsReview & { provider_reply?: string }).provider_reply && (
                    <div className="mt-2.5 pl-3 border-l-2 border-primary/30">
                      <p className="text-[10px] font-semibold text-primary uppercase tracking-wider mb-1">Provider replied</p>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {(r as RmsReview & { provider_reply?: string }).provider_reply}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Tab: Availability ──────────────────────────────────────────────────────────
function AvailabilityTab({ skill }: { skill: RmsSkill }) {
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  // Mock weekly grid — in production wire to a real availability table
  const available = [0,1,2,3,4]; // Mon–Fri
  return (
    <div className="py-4 space-y-4">
      <div className="flex items-center gap-2">
        {skill.is_available_now && (
          <Badge className="bg-success/10 text-success border-success/30 gap-1 text-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
            Available Now
          </Badge>
        )}
      </div>
      <div>
        <h3 className="rms-section-label">Weekly Schedule</h3>
        <div className="grid grid-cols-7 gap-1.5">
          {days.map((d, i) => (
            <div key={d} className={`rounded-lg p-2 text-center border ${
              available.includes(i)
                ? 'bg-primary/10 border-primary/25 text-primary'
                : 'bg-muted/50 border-border text-muted-foreground'
            }`}>
              <p className="text-[10px] font-bold">{d}</p>
              <p className="text-[9px] mt-0.5">{available.includes(i) ? '✓' : '—'}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-xl bg-card/60 border border-border p-4 text-sm text-muted-foreground">
        <p>Typical response time: <span className="font-semibold text-foreground">Within 2 hours</span></p>
        <p className="mt-1">Preferred work hours: <span className="font-semibold text-foreground">9 AM – 7 PM</span></p>
      </div>
    </div>
  );
}

// ── Hire Now Dialog (3-step booking flow) ─────────────────────────────────────
type ServiceType = 'hourly' | 'daily' | 'project';

interface HireNowDialogProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  skill: RmsSkill;
  onBooked: () => void;
  hasAccess: boolean;
}

function HireNowDialog({ open, onOpenChange, skill, onBooked, hasAccess }: HireNowDialogProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [step,        setStep]        = useState<1 | 2 | 3>(1);
  const [serviceType, setServiceType] = useState<ServiceType>('hourly');
  const [date,        setDate]        = useState('');
  const [time,        setTime]        = useState('09:00');
  const [notes,       setNotes]       = useState('');
  const [booking,     setBooking]     = useState(false);

  // Derive price for selected service type
  const price =
    serviceType === 'hourly'   ? skill.hourly_price  :
    serviceType === 'daily'    ? skill.daily_price   :
    /* project */                skill.project_price ?? 0;

  const priceSuffix =
    serviceType === 'hourly' ? '/hr' :
    serviceType === 'daily'  ? '/day' : ' (project)';

  // Reset on open
  useEffect(() => {
    if (open) { setStep(1); setDate(''); setTime('09:00'); setNotes(''); }
  }, [open]);

  // Minimum date = today
  const today = new Date().toISOString().split('T')[0];

  const SERVICE_OPTIONS: { value: ServiceType; label: string; desc: string; price: number | undefined }[] = [
    { value: 'hourly',   label: 'Hourly',       desc: 'Billed per hour',              price: skill.hourly_price  ?? undefined },
    { value: 'daily',    label: 'Full Day',      desc: 'Single full-day session',      price: skill.daily_price   ?? undefined },
    { value: 'project',  label: 'Project-based', desc: 'Fixed price, agreed scope',    price: skill.project_price ?? undefined },
  ].filter((o): o is { value: ServiceType; label: string; desc: string; price: number } => o.price != null);

  // Preload Razorpay SDK as soon as the booking dialog opens — shared module-level cache
  useEffect(() => {
    if (!open) return;
    preloadRazorpaySdk();
  }, [open]);

  const handleBook = async () => {
    if (!user) { onOpenChange(false); navigate('/login'); return; }
    if (!date) { toast.error('Please select a date'); return; }
    setBooking(true);
    try {
      // SDK already loading/loaded from dialog-open preload — resolves instantly
      const loaded = await preloadRazorpaySdk();
      if (!loaded || !(window as any).Razorpay) {
        throw new Error('Razorpay was blocked. Please disable your ad-blocker and try again.');
      }

      const { data: { session } } = await supabase.auth.getSession();

      // Create Razorpay order (no booking row yet — avoids ghost bookings on cancel)
      const { data: res, error: createErr } = await supabase.functions.invoke('rms_razorpay_create_order', {
        body: {
          skillId:    skill.id,
          skillTitle: skill.title,
          serviceType,
          amount:     price ?? 0,
        },
        headers: { Authorization: `Bearer ${session?.access_token}` },
      });
      if (createErr || res?.code !== 'SUCCESS') {
        throw new Error(res?.message ?? createErr?.message ?? 'Order creation failed');
      }

      const orderData = res.data;
      const rzp = new (window as any).Razorpay({
        key:         orderData.keyId,
        amount:      orderData.amount,
        currency:    orderData.currency,
        name:        '360JobAI',
        description: skill.title,
        order_id:    orderData.razorpayOrderId,
        // Prefill from authenticated user — faster checkout UX
        prefill: {
          email:   user.email ?? '',
          name:    user.user_metadata?.full_name ?? '',
          contact: user.user_metadata?.phone ?? '',
        },
        theme: { color: '#8b5cf6' },
        handler: async (response: any) => {
          try {
            // Payment succeeded — NOW create the booking row
            const scheduledAt = new Date(`${date}T${time}:00`).toISOString();
            const newBooking = await createBooking({
              skill_id:     skill.id,
              provider_id:  skill.provider_id,
              service_type: serviceType,
              amount:       price ?? 0,
              scheduled_at: scheduledAt,
              notes:        notes || undefined,
            });

            // Verify payment + confirm booking
            const { data: vRes, error: vErr } = await supabase.functions.invoke('rms_razorpay_verify_payment', {
              body: {
                razorpay_order_id:   response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature:  response.razorpay_signature,
                bookingId:           newBooking.id,
              },
            });
            if (vErr || vRes?.code !== 'SUCCESS') {
              toast.error('Payment received but verification failed. Please contact support with your payment ID: ' + response.razorpay_payment_id);
              return;
            }
            onBooked();
            setStep(3);
          } catch (err) {
            toast.error('Booking creation failed after payment. Please contact support.');
          } finally {
            setBooking(false);
          }
        },
        modal: { ondismiss: () => setBooking(false) },
      });
      rzp.on('payment.failed', (r: any) => {
        toast.error(r.error?.description || 'Payment failed. Please try again.');
        setBooking(false);
      });
      rzp.open();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Booking failed. Please try again.');
      setBooking(false);
    }
  };

  const prov = skill.profiles;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-primary" />
            Hire Now
            {!user ? null : step < 3 && (
              <span className="ml-auto text-xs font-normal text-muted-foreground">Step {step} of 2</span>
            )}
          </DialogTitle>
        </DialogHeader>

        {/* ── Not logged in ─────────────────────────────────────────── */}
        {!user && (
          <div className="py-6 text-center space-y-4">
            <div className="flex justify-center">
              <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center">
                <Lock className="h-7 w-7 text-primary" />
              </div>
            </div>
            <div>
              <p className="text-base font-bold">Login Required</p>
              <p className="text-sm text-muted-foreground mt-1">
                You need to be logged in to hire a skill provider.
              </p>
            </div>
            <DialogFooter className="flex-col gap-2 sm:flex-row pt-1">
              <Button variant="outline" onClick={() => onOpenChange(false)} className="w-full sm:w-auto">Cancel</Button>
              <Link to="/login" className="w-full sm:w-auto">
                <Button className="w-full gap-2">
                  <LogIn className="h-3.5 w-3.5" /> Log In to Continue
                </Button>
              </Link>
            </DialogFooter>
          </div>
        )}

        {/* ── Step 1: Service type ─────────────────────────────────────── */}
        {user && step === 1 && (
          <div className="space-y-4 py-1">
            {/* Provider mini-card */}
            <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 border border-border">
              <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0">
                {prov?.full_name?.[0]?.toUpperCase() ?? 'P'}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">{prov?.full_name ?? 'Provider'}</p>
                <p className="text-xs text-muted-foreground truncate">{skill.title}</p>
              </div>
              {skill.is_available_now && (
                <Badge className="ml-auto shrink-0 bg-success/10 text-success border-success/30 text-[10px] gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" /> Now
                </Badge>
              )}
            </div>

            <p className="text-sm font-medium">Choose a service type</p>
            <div className="space-y-2">
              {SERVICE_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setServiceType(opt.value)}
                  className={`w-full flex items-center justify-between rounded-xl border p-3.5 text-left transition-all ${
                    serviceType === opt.value
                      ? 'border-primary bg-primary/8 ring-1 ring-primary/30'
                      : 'border-border bg-card hover:border-primary/30'
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold">{opt.label}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{opt.desc}</p>
                  </div>
                  <div className="text-right shrink-0 ml-4">
                    <p className="text-base font-bold text-primary">₹{opt.price}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {opt.value === 'hourly' ? '/hr' : opt.value === 'daily' ? '/day' : 'fixed'}
                    </p>
                  </div>
                </button>
              ))}
              {SERVICE_OPTIONS.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">Contact provider for pricing.</p>
              )}
            </div>

            <DialogFooter className="pt-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button onClick={() => setStep(2)} disabled={SERVICE_OPTIONS.length === 0} className="gap-2">
                Next <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </DialogFooter>
          </div>
        )}

        {/* ── Step 2: Date / time + notes ─────────────────────────────── */}
        {user && step === 2 && (
          <div className="space-y-4 py-1">
            {/* Summary pill */}
            <div className="flex items-center justify-between rounded-xl bg-primary/8 border border-primary/20 px-4 py-2.5">
              <span className="text-xs text-muted-foreground capitalize">{serviceType}</span>
              <span className="text-base font-bold text-primary">
                ₹{price}<span className="text-xs font-normal text-muted-foreground">{priceSuffix}</span>
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium mb-1.5 block flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-primary" /> Select Date *
                </label>
                <Input
                  type="date"
                  min={today}
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="h-10"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-primary" /> Start Time
                </label>
                <Input
                  type="time"
                  value={time}
                  onChange={e => setTime(e.target.value)}
                  className="h-10"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Notes (optional)</label>
                <Textarea
                  placeholder="Any specific instructions, location, or requirements…"
                  rows={3}
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                />
              </div>
            </div>

            <Separator />

            {/* Order summary */}
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground capitalize">{serviceType} rate</span>
                <span className="font-semibold">₹{price}{priceSuffix}</span>
              </div>
              {date && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Scheduled</span>
                  <span className="font-semibold">
                    {new Date(`${date}T${time}`).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}
                    {' @ '}{time}
                  </span>
                </div>
              )}
            </div>

            <DialogFooter className="pt-1">
              <Button variant="outline" onClick={() => setStep(1)} className="gap-1.5">
                <ChevronLeft className="h-3.5 w-3.5" /> Back
              </Button>
              <Button
                onClick={handleBook}
                disabled={booking || !date}
                className="gap-2"
              >
                <Zap className="h-3.5 w-3.5" />
                {booking ? 'Confirming…' : 'Confirm Booking'}
              </Button>
            </DialogFooter>
          </div>
        )}

        {/* ── Step 3: Booking + Payment Success ───────────────────────── */}
        {user && step === 3 && (
          <div className="py-6 text-center space-y-4">
            <div className="flex justify-center">
              <div className="h-16 w-16 rounded-full bg-success/15 flex items-center justify-center">
                <PartyPopper className="h-8 w-8 text-success" />
              </div>
            </div>
            <div>
              <p className="text-lg font-bold">Booking Confirmed!</p>
              <p className="text-sm text-muted-foreground mt-1">
                Payment received. Your booking with{' '}
                <span className="font-semibold text-foreground">{prov?.full_name}</span> is
                now confirmed. You'll receive a notification once they accept.
              </p>
            </div>
            <div className="rounded-xl bg-card border border-border p-4 text-sm space-y-1.5 text-left">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Service</span>
                <span className="font-semibold capitalize">{serviceType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Amount Paid</span>
                <span className="font-semibold text-primary">₹{price}{priceSuffix}</span>
              </div>
              {date && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Scheduled</span>
                  <span className="font-semibold">
                    {new Date(`${date}T${time}`).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}
                    {' @ '}{time}
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-1 border-t border-border">
                <span className="text-muted-foreground">Payment</span>
                <span className="font-semibold text-success">Paid via Razorpay</span>
              </div>
            </div>
            <DialogFooter className="flex-col gap-2 sm:flex-row pt-2">
              <Link to="/rent-my-skill/bookings" className="w-full sm:w-auto">
                <Button variant="outline" className="w-full">View My Bookings</Button>
              </Link>
              <Button onClick={() => onOpenChange(false)} className="w-full sm:w-auto">Done</Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────────
export default function RentMySkillProviderProfile() {
  const { id } = useParams<{ id: string }>();
  const { user, profile } = useAuth();
  const { sub } = useSubscription();
  const navigate = useNavigate();

  const [skill,     setSkill]     = useState<RmsSkill | null>(null);
  const [portfolio, setPortfolio] = useState<RmsPortfolio[]>([]);
  const [reviews,   setReviews]   = useState<RmsReview[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [saved,     setSaved]     = useState(false);

  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enqMessage,  setEnqMessage]  = useState('');
  const [enqBudget,   setEnqBudget]   = useState('');
  const [enqType,     setEnqType]     = useState<'hourly' | 'daily' | 'project'>('hourly');
  const [sending,     setSending]     = useState(false);

  const [hireNowOpen, setHireNowOpen] = useState(false);

  const [reportOpen,   setReportOpen]   = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reporting,    setReporting]    = useState(false);

  // Review dialog state — uses DB RPC so only genuine renters can open it
  const [reviewOpen,       setReviewOpen]       = useState(false);
  const [completedBooking, setCompletedBooking] = useState<{ booking_id: string; already_reviewed: boolean } | null>(null);

  const hasAccess = !!sub;
  const isOwnSkill = !!(skill && user && skill.provider_id === user.id);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      getSkillById(id),
      getPortfolioBySkill(id),
      getReviewsBySkill(id),
    ]).then(([s, p, r]) => {
      setSkill(s); setPortfolio(p); setReviews(r);
    }).catch(() => toast.error('Failed to load provider profile'))
      .finally(() => setLoading(false));
  }, [id]);

  // Gate: use DB RPC — only users with a completed booking for this skill can review
  useEffect(() => {
    if (!user || !id) return;
    getBookingForReview(id)
      .then(result => setCompletedBooking(result))
      .catch(() => { /* silently ignore */ });
  }, [user, id]);

  const handleEnquiry = async () => {
    if (!user) { navigate('/login'); return; }
    if (!skill || !enqMessage.trim()) { toast.error('Please write a message'); return; }
    setSending(true);
    try {
      await sendEnquiry({ skill_id: skill.id, provider_id: skill.provider_id, message: enqMessage, budget: enqBudget ? Number(enqBudget) : undefined, service_type: enqType });
      toast.success('Enquiry sent! The provider will respond shortly.');
      setEnquiryOpen(false); setEnqMessage('');
    } catch { toast.error('Failed to send enquiry.'); }
    finally { setSending(false); }
  };

  const handleReport = async () => {
    if (!user) { navigate('/login'); return; }
    if (!reportReason.trim()) { toast.error('Please provide a reason'); return; }
    if (!skill) return;
    setReporting(true);
    try {
      await createReport({ reported_id: skill.provider_id, skill_id: skill.id, reason: reportReason });
      toast.success('Report submitted.'); setReportOpen(false);
    } catch { toast.error('Failed to submit report.'); }
    finally { setReporting(false); }
  };

  // ── Loading skeleton ─────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Skeleton className="h-48 w-full rounded-none" />
        <div className="container mx-auto px-4 max-w-5xl -mt-10 grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4 pt-16">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-5 w-64" />
            <Skeleton className="h-48 rounded-xl" />
          </div>
          <div className="space-y-4 pt-4">
            <Skeleton className="h-72 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!skill) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-40" />
          <p className="font-semibold mb-2">Skill profile not found</p>
          <Link to="/rent-my-skill/search"><Button variant="outline">Back to Search</Button></Link>
        </div>
      </div>
    );
  }

  const prov     = skill.profiles;
  const initials = prov?.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() ?? 'P';

  // Background images for hero — cycle by provider_id hash
  const BG_IMAGES = [
    'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_30971d3e-ed4b-4607-9951-7d717ca594b7.jpg',
    'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_8f12edde-cdd9-4c8f-9b47-d028e8977126.jpg',
    'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_973910f0-ba02-4655-a8dd-1d436b024cc7.jpg',
  ];
  const bgIdx = skill.provider_id.charCodeAt(0) % BG_IMAGES.length;
  const heroBg = BG_IMAGES[bgIdx];

  return (
    <div className="min-h-screen bg-background pb-16">

      {/* ── Hero Banner — image only, no text overlay ─────────────────── */}
      <div className="relative w-full h-52 md:h-64 overflow-hidden">
        <img
          src={skill.banner_url ?? heroBg}
          alt="Profile background"
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Subtle darkening at top for button readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/20" />

        {/* Back + action buttons */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-sm text-white/90 hover:text-white bg-black/30 hover:bg-black/50 rounded-full px-3 py-1.5 backdrop-blur-sm transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const url = window.location.href;
                if (navigator.share) {
                  navigator.share({ title: prov?.full_name ?? 'Skill Profile', url }).catch(() => {});
                } else {
                  navigator.clipboard.writeText(url);
                  toast.success('Link copied!');
                }
              }}
              className="p-2 text-white/80 hover:text-white bg-black/30 hover:bg-black/50 rounded-full backdrop-blur-sm transition-colors"
            >
              <Share2 className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setSaved(s => !s)}
              className={`p-2 rounded-full backdrop-blur-sm transition-colors ${saved ? 'text-red-400 bg-red-400/25' : 'text-white/80 hover:text-white bg-black/30 hover:bg-black/50'}`}
            >
              <Heart className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* ── Profile identity strip — below the hero image ─────────────── */}
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="flex items-end gap-4 -mt-10 md:-mt-12 relative z-10 pb-5 border-b border-border">
          {/* Avatar — lifted above the image edge */}
          <Avatar className="h-20 w-20 md:h-24 md:w-24 shrink-0 ring-4 ring-background shadow-2xl">
            <AvatarImage src={prov?.avatar_url ?? ''} alt="" />
            <AvatarFallback className="bg-primary text-white text-2xl font-extrabold tracking-tight">
              {initials}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 pt-12 md:pt-14 flex-1">
            {/* Provider name */}
            {prov?.full_name && (
              <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-0.5 truncate">
                {prov.full_name}
              </p>
            )}
            {/* Skill title */}
            <h1 className="text-xl md:text-2xl font-extrabold leading-tight text-balance text-foreground">
              {skill.title}
            </h1>

            {/* Rating · location · availability badges */}
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              <div className="flex items-center gap-1">
                {skill.total_reviews > 0 ? (
                  <>
                    <Star className="h-3.5 w-3.5 text-yellow-400 fill-current" />
                    <span className="text-sm font-semibold">{skill.avg_rating.toFixed(1)}</span>
                    <span className="text-xs text-muted-foreground">({skill.total_reviews} review{skill.total_reviews !== 1 ? 's' : ''})</span>
                  </>
                ) : (
                  <>
                    {[1,2,3,4,5].map(i => <Star key={i} className="h-3.5 w-3.5 text-muted-foreground/30" />)}
                    <span className="text-xs text-muted-foreground ml-1">No ratings yet</span>
                  </>
                )}
              </div>
              {prov?.location && (
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3" />{prov.location}
                </span>
              )}
              {skill.is_available_now && (
                <Badge className="bg-success/15 text-success border-success/40 gap-1 text-[10px]">
                  <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" /> Available Now
                </Badge>
              )}
              {skill.is_boosted && skill.boost_plan && (
                <Badge className="bg-yellow-400/15 text-yellow-500 border-yellow-400/30 text-[10px]">
                  ✦ {skill.boost_plan === 'spotlight' ? 'Spotlight' : skill.boost_plan === 'premium' ? 'Premium' : 'Boosted'}
                </Badge>
              )}
            </div>

            {/* Category pill */}
            {skill.rms_categories?.name && (
              <div className="mt-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
                  {skill.rms_categories.name}
                </span>
              </div>
            )}

            {/* Colorful skill tag chips */}
            {skill.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2.5">
                {skill.tags.slice(0, 8).map((tag, i) => {
                  const CHIP_COLORS = [
                    'bg-violet-500/15 text-violet-500 border-violet-400/30',
                    'bg-sky-500/15 text-sky-500 border-sky-400/30',
                    'bg-emerald-500/15 text-emerald-500 border-emerald-400/30',
                    'bg-pink-500/15 text-pink-500 border-pink-400/30',
                    'bg-amber-500/15 text-amber-600 border-amber-400/30',
                    'bg-teal-500/15 text-teal-500 border-teal-400/30',
                    'bg-rose-500/15 text-rose-500 border-rose-400/30',
                    'bg-indigo-500/15 text-indigo-500 border-indigo-400/30',
                  ];
                  return (
                    <span
                      key={tag}
                      className={`inline-flex items-center text-[11px] font-medium px-2.5 py-1 rounded-full border ${CHIP_COLORS[i % CHIP_COLORS.length]}`}
                    >
                      {tag}
                    </span>
                  );
                })}
                {skill.tags.length > 8 && (
                  <span className="inline-flex items-center text-[11px] font-medium px-2.5 py-1 rounded-full border bg-muted text-muted-foreground border-border">
                    +{skill.tags.length - 8} more
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Content below hero ────────────────────────────────────────── */}
      <div className="container mx-auto px-4 max-w-5xl">

        {/* ── Stats strip ──────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-6">          {[
            { value: skill.avg_rating.toFixed(1), label: 'Rating',         icon: <Star className="h-4 w-4 text-yellow-400 fill-current" /> },
            { value: skill.total_reviews,          label: 'Reviews',        icon: <MessageSquare className="h-4 w-4 text-primary" /> },
            { value: skill.total_bookings,         label: 'Jobs Done',      icon: <CheckCircle2 className="h-4 w-4 text-success" /> },
            { value: `${skill.experience_years}y`, label: 'Experience',     icon: <Briefcase className="h-4 w-4 text-accent" /> },
          ].map(s => (
            <Card key={s.label} className="rms-card">
              <CardContent className="p-3 md:p-4 text-center">
                <div className="flex justify-center mb-1.5">{s.icon}</div>
                <p className="text-lg font-extrabold leading-tight">{s.value}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* ── Mobile CTA strip ─────────────────────────────────────────── */}
        <div className="md:hidden flex gap-2 mb-5">
          <Button variant="outline" onClick={() => setEnquiryOpen(true)} className="flex-1 gap-1.5">
            <Send className="h-3.5 w-3.5" /> Enquire
          </Button>
          {user && (
            <Button onClick={() => setHireNowOpen(true)} className="flex-1 gap-1.5">
              <Zap className="h-3.5 w-3.5" /> Hire Now
            </Button>
          )}
        </div>

        {/* ── Main grid: tabs + sidebar ─────────────────────────────────── */}
        <div className="grid md:grid-cols-3 gap-6 items-start">

          {/* Left: Tabs */}
          <div className="md:col-span-2">
            <Tabs defaultValue="about">
              <TabsList className="mb-1 border-b border-border bg-transparent p-0 h-auto rounded-none w-full justify-start gap-1 flex-wrap">
                {(['about','skills','portfolio','reviews','availability'] as const).map(t => (
                  <TabsTrigger
                    key={t}
                    value={t}
                    className="capitalize rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:bg-transparent px-3 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {t}
                  </TabsTrigger>
                ))}
              </TabsList>

              <TabsContent value="about">     <AboutTab skill={skill} /></TabsContent>
              <TabsContent value="skills">    <SkillsTab skill={skill} /></TabsContent>
              <TabsContent value="portfolio"> <PortfolioTab portfolio={portfolio} /></TabsContent>
              <TabsContent value="reviews">
                <ReviewsTab
                  reviews={reviews}
                  skill={skill}
                  completedBooking={completedBooking}
                  isOwnSkill={isOwnSkill}
                  onOpenReview={() => setReviewOpen(true)}
                />
              </TabsContent>
              <TabsContent value="availability"><AvailabilityTab skill={skill} /></TabsContent>
            </Tabs>
          </div>

          {/* Right: Sticky pricing sidebar */}
          <div className="hidden md:block">
            <Card className="border border-primary/20 bg-card sticky top-6">
              <CardContent className="p-5 space-y-4">

                {/* Pricing tiers */}
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Pricing</p>
                  {[
                    { label: 'Hourly Rate',   price: skill.hourly_price,  suffix: '/hr' },
                    { label: 'Full Day Rate',  price: skill.daily_price,   suffix: '/day' },
                    { label: 'Project Price',  price: skill.project_price, suffix: '' },
                  ].filter(p => p.price).map(p => (
                    <div key={p.label} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                      <p className="text-xs text-muted-foreground">{p.label}</p>
                      <p className="text-base font-bold text-primary">
                        ₹{p.price}<span className="text-xs font-normal text-muted-foreground">{p.suffix}</span>
                      </p>
                    </div>
                  ))}
                  {!skill.hourly_price && !skill.daily_price && !skill.project_price && (
                    <p className="text-sm text-muted-foreground">Contact for pricing</p>
                  )}
                </div>

                {/* CTA buttons */}
                {!user ? (
                  <Link to="/login"><Button className="w-full">Login to Enquire</Button></Link>
                ) : (
                  <div className="space-y-2">
                    <Button className="w-full gap-2 font-semibold" onClick={() => setHireNowOpen(true)}>
                      <Zap className="h-3.5 w-3.5" /> Hire Now
                    </Button>
                    <Button variant="outline" className="w-full gap-2" onClick={() => setEnquiryOpen(true)}>
                      <Send className="h-3.5 w-3.5" /> Send Enquiry
                    </Button>
                    <Link to="/messages">
                      <Button variant="outline" className="w-full gap-2">
                        <MessageSquare className="h-3.5 w-3.5" /> Chat
                      </Button>
                    </Link>
                  </div>
                )}

                {/* Quick stats */}
                <div className="pt-2 border-t border-border space-y-2">
                  {[
                    { icon: <Calendar className="h-3.5 w-3.5 text-primary" />,     label: `${skill.experience_years}+ years experience` },
                    { icon: <BookOpen className="h-3.5 w-3.5 text-primary" />,     label: `${skill.total_bookings} bookings completed` },
                    { icon: <Star className="h-3.5 w-3.5 text-yellow-400 fill-current" />, label: `${skill.avg_rating.toFixed(1)} average rating` },
                  ].map(i => (
                    <div key={i.label} className="flex items-center gap-2 text-xs text-muted-foreground">
                      {i.icon} {i.label}
                    </div>
                  ))}
                </div>

                {/* Portfolio highlights */}
                {portfolio.length > 0 && (
                  <div className="pt-2 border-t border-border">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Portfolio</p>
                      <span className="text-[10px] text-primary cursor-pointer hover:underline">View All</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5 sm:gap-1.5">
                      {portfolio.slice(0, 4).map(item => (
                        <div key={item.id} className="aspect-square rounded-md overflow-hidden bg-muted">
                          {item.image_url
                            ? <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                            : <div className="w-full h-full flex items-center justify-center bg-primary/5 text-primary/30"><Briefcase className="h-3 w-3" /></div>
                          }
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Report link */}
                {user && (
                  <button onClick={() => setReportOpen(true)}
                    className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-destructive transition-colors">
                    <Flag className="h-3 w-3" /> Report this profile
                  </button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* ── Enquiry Dialog ─────────────────────────────────────────────── */}
      <Dialog open={enquiryOpen} onOpenChange={setEnquiryOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {user ? `Send Enquiry to ${prov?.full_name}` : 'Login Required'}
            </DialogTitle>
          </DialogHeader>

          {/* Not logged in — inline prompt */}
          {!user ? (
            <div className="py-4 text-center space-y-4">
              <div className="flex justify-center">
                <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center">
                  <Lock className="h-7 w-7 text-primary" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                Only registered users can send enquiries to skill providers.<br />
                Please log in or create a free account to continue.
              </p>
              <DialogFooter className="flex-col gap-2 sm:flex-row pt-1">
                <Button variant="outline" onClick={() => setEnquiryOpen(false)} className="w-full sm:w-auto">Cancel</Button>
                <Link to="/login" className="w-full sm:w-auto">
                  <Button className="w-full gap-2">
                    <LogIn className="h-3.5 w-3.5" /> Log In to Enquire
                  </Button>
                </Link>
              </DialogFooter>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Service Type</label>
                  <Select value={enqType} onValueChange={v => setEnqType(v as typeof enqType)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hourly">Hourly</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="project">Project-based</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Your Budget (₹, optional)</label>
                  <Input type="number" placeholder="e.g. 2000" value={enqBudget} onChange={e => setEnqBudget(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Message *</label>
                  <Textarea placeholder="Describe what you need, timeline and any specific requirements…" rows={4}
                    value={enqMessage} onChange={e => setEnqMessage(e.target.value)} />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setEnquiryOpen(false)}>Cancel</Button>
                <Button onClick={handleEnquiry} disabled={sending || !enqMessage.trim()} className="gap-2">
                  <Send className="h-3.5 w-3.5" /> {sending ? 'Sending…' : 'Send Enquiry'}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Hire Now Dialog ────────────────────────────────────────────── */}
      {skill && (
        <HireNowDialog
          open={hireNowOpen}
          onOpenChange={setHireNowOpen}
          skill={skill}
          hasAccess={hasAccess}
          onBooked={() => {
            // Optimistically bump booking count
            setSkill(s => s ? { ...s, total_bookings: s.total_bookings + 1 } : s);
            // Re-check via RPC so the review CTA appears if now eligible
            if (user && id) {
              getBookingForReview(id).then(result => setCompletedBooking(result)).catch(() => {});
            }
          }}
        />
      )}

      {/* ── Review Dialog ──────────────────────────────────────────────── */}
      {skill && completedBooking && !completedBooking.already_reviewed && (
        <ReviewDialog
          open={reviewOpen}
          onOpenChange={setReviewOpen}
          booking={completedBooking}
          skill={skill}
          onReviewSubmitted={(newReview) => {
            // Prepend new review to list + update rating stats optimistically
            setReviews(prev => [newReview, ...prev]);
            setSkill(s => {
              if (!s) return s;
              const newTotal = s.total_reviews + 1;
              const newAvg   = ((s.avg_rating * s.total_reviews) + newReview.rating) / newTotal;
              return { ...s, total_reviews: newTotal, avg_rating: Math.round(newAvg * 10) / 10 };
            });
            // Mark this booking as reviewed so the CTA disappears
            setCompletedBooking(b => b ? { ...b, already_reviewed: true } : b);
            toast.success('Review submitted! Thank you.');
          }}
        />
      )}

      {/* ── Report Dialog ──────────────────────────────────────────────── */}
      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-md">
          <DialogHeader><DialogTitle>Report This Profile</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Please describe the reason for reporting this profile.</p>
            <Textarea placeholder="e.g. Fake profile, misleading information…" rows={4}
              value={reportReason} onChange={e => setReportReason(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReportOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleReport} disabled={reporting || !reportReason.trim()}>
              {reporting ? 'Submitting…' : 'Submit Report'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

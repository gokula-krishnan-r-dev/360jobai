import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Zap, ClipboardList, Users, Trophy, ArrowRight, CheckCircle2 } from 'lucide-react';

const STEPS = [
  { icon: <ClipboardList className="h-5 w-5" />, step: '1', title: 'Post a Project', desc: 'Describe what you need, set your budget & deadline — takes under 2 minutes.', time: '~2 min' },
  { icon: <Users className="h-5 w-5" />, step: '2', title: 'Receive Bids Fast', desc: 'Verified freelancers start bidding immediately. Average first bid arrives in under 5 minutes.', time: '< 5 min' },
  { icon: <Zap className="h-5 w-5" />, step: '3', title: 'Review AI-Ranked Proposals', desc: 'AI scores each bid by relevance, price, and freelancer track record so you see the best first.', time: 'instant' },
  { icon: <Trophy className="h-5 w-5" />, step: '4', title: 'Hire & Start Work', desc: 'Award the project with one click. The freelancer is notified instantly and work begins.', time: '1 click' },
];

const PROOF_POINTS = [
  'Average first bid in < 5 minutes',
  'Verified freelancer profiles only',
  'AI-ranked proposals — best first',
  'Anti-fraud protection on every bid',
  'One-click award & instant notification',
  'No agency fees, no middlemen',
];

export default function HireIn5Minutes() {
  return (
    <section className="bg-card border-y border-border py-14 px-4">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-accent/10 border border-accent/20 px-4 py-1.5 text-sm font-semibold text-accent mb-4">
            <Zap className="h-4 w-4" /> Hire in 5 Minutes
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-balance mb-3">
            From project idea to hired freelancer —{' '}
            <span className="text-primary">in under 5 minutes</span>
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto text-sm md:text-base text-pretty">
            360JobAI's live bidding marketplace connects you with skilled freelancers the moment you post.
            No waiting, no back-and-forth emails.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          {STEPS.map((s, i) => (
            <div key={i} className="relative flex flex-col items-center text-center gap-3">
              {/* Connector */}
              {i < STEPS.length - 1 && (
                <div className="hidden md:block absolute top-6 left-[calc(50%+2rem)] right-[-calc(50%-2rem)] h-px bg-border" />
              )}
              <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md">
                {s.icon}
              </div>
              <div className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2.5 py-0.5 text-[11px] font-bold text-accent tracking-wide uppercase">
                <Zap className="h-2.5 w-2.5" />{s.time}
              </div>
              <h3 className="font-semibold text-sm">{s.title}</h3>
              <p className="text-xs text-muted-foreground text-pretty max-w-[200px]">{s.desc}</p>
            </div>
          ))}
        </div>

        {/* Proof points + CTA */}
        <div className="rounded-2xl bg-muted/50 border border-border p-6 md:p-8 flex flex-col md:flex-row items-center gap-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 flex-1 w-full">
            {PROOF_POINTS.map((point, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                <span>{point}</span>
              </div>
            ))}
          </div>
          <div className="flex flex-col items-center gap-3 shrink-0 text-center">
            <Link to="/freelance/post">
              <Button size="lg" className="gap-2 px-8 shadow-md">
                <Zap className="h-4 w-4" />
                Post a Project Free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <p className="text-xs text-muted-foreground">No credit card required to post</p>
          </div>
        </div>
      </div>
    </section>
  );
}

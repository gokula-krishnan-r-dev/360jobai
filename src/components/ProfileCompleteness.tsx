import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2, Circle, User, FileText, Briefcase,
  GraduationCap, Wrench, Target, ChevronDown, ChevronUp,
  Sparkles, ArrowRight,
} from 'lucide-react';
import type { Profile, Resume } from '@/types/types';

interface Section {
  key: string;
  icon: React.ReactNode;
  label: string;
  description: string;
  href: string;
  weight: number; // contribution to total %
  complete: boolean;
  incomplete_tip: string;
}

interface Props {
  profile: Profile | null;
  resume: Resume | null;
}

function useSections(profile: Profile | null, resume: Resume | null): Section[] {
  return useMemo(() => [
    {
      key: 'name',
      icon: <User className="h-3.5 w-3.5" />,
      label: 'Full Name',
      description: 'Your display name',
      href: '/profile',
      weight: 10,
      complete: Boolean(profile?.full_name?.trim()),
      incomplete_tip: 'Add your full name so employers know who you are.',
    },
    {
      key: 'bio',
      icon: <User className="h-3.5 w-3.5" />,
      label: 'Bio / About',
      description: 'A short personal introduction',
      href: '/profile',
      weight: 10,
      complete: Boolean(profile?.bio && profile.bio.trim().length >= 30),
      incomplete_tip: 'Write a short bio (30+ chars) describing your professional background.',
    },
    {
      key: 'location',
      icon: <Target className="h-3.5 w-3.5" />,
      label: 'Location',
      description: 'Your city or region',
      href: '/profile',
      weight: 5,
      complete: Boolean(profile?.location?.trim()),
      incomplete_tip: 'Add your location to appear in location-based job searches.',
    },
    {
      key: 'skills',
      icon: <Wrench className="h-3.5 w-3.5" />,
      label: 'Skills (5+)',
      description: 'Technical & soft skills',
      href: '/profile',
      weight: 20,
      complete: (profile?.skills?.length ?? 0) >= 5,
      incomplete_tip: 'Add at least 5 skills — these are used for AI job matching and ATS filters.',
    },
    {
      key: 'desired_role',
      icon: <Target className="h-3.5 w-3.5" />,
      label: 'Desired Role',
      description: 'The job title you\'re targeting',
      href: '/profile',
      weight: 5,
      complete: Boolean(profile?.desired_role?.trim()),
      incomplete_tip: 'Set your desired role so AI can prioritise the right jobs for you.',
    },
    {
      key: 'resume_summary',
      icon: <FileText className="h-3.5 w-3.5" />,
      label: 'Resume Summary',
      description: 'Professional summary on your resume',
      href: '/resume',
      weight: 15,
      complete: Boolean(resume?.summary && resume.summary.trim().length >= 50),
      incomplete_tip: 'Write a 50+ character professional summary in your resume.',
    },
    {
      key: 'work_experience',
      icon: <Briefcase className="h-3.5 w-3.5" />,
      label: 'Work Experience',
      description: 'At least one role added',
      href: '/resume',
      weight: 20,
      complete: (resume?.work_experience?.length ?? 0) > 0,
      incomplete_tip: 'Add at least one work experience entry to your resume.',
    },
    {
      key: 'education',
      icon: <GraduationCap className="h-3.5 w-3.5" />,
      label: 'Education',
      description: 'Degree or qualification',
      href: '/resume',
      weight: 10,
      complete: (resume?.education?.length ?? 0) > 0,
      incomplete_tip: 'Add your highest qualification to build employer trust.',
    },
    {
      key: 'resume_skills',
      icon: <Wrench className="h-3.5 w-3.5" />,
      label: 'Resume Skills',
      description: 'Skills listed on your resume',
      href: '/resume',
      weight: 5,
      complete: (resume?.skills?.length ?? 0) >= 3,
      incomplete_tip: 'Add 3+ skills to your resume for ATS keyword matching.',
    },
  ], [profile, resume]);
}

function statusLabel(pct: number) {
  if (pct >= 90) return { text: 'Profile Complete', cls: 'bg-success/10 text-success border-emerald-300' };
  if (pct >= 65) return { text: 'Almost There', cls: 'bg-warning/10 text-warning border-amber-300' };
  if (pct >= 35) return { text: 'Getting Started', cls: 'bg-primary/10 text-primary border-blue-300' };
  return { text: 'Incomplete', cls: 'bg-rose-500/10 text-destructive border-rose-300' };
}

export default function ProfileCompleteness({ profile, resume }: Props) {
  const sections = useSections(profile, resume);
  const [expanded, setExpanded] = useState(false);

  const totalWeight = sections.reduce((s, c) => s + c.weight, 0);
  const completedWeight = sections.filter(s => s.complete).reduce((s, c) => s + c.weight, 0);
  const pct = Math.round((completedWeight / totalWeight) * 100);
  const missing = sections.filter(s => !s.complete);
  const { text: statusText, cls: statusCls } = statusLabel(pct);
  const nextAction = missing[0] ?? null;

  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(124,58,237,0.2)' }}>
            <Sparkles className="h-3.5 w-3.5" style={{ color: '#a78bfa' }} />
          </div>
          <span className="text-sm font-semibold text-white">Profile Completeness</span>
        </div>
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${statusCls}`}>{statusText}</span>
      </div>

      <div className="px-4 pb-4 space-y-3">
        {/* Progress bar */}
        <div className="flex items-center gap-3">
          <div className="flex-1 min-w-0 h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
            <div className="h-full rounded-full transition-all duration-700"
              style={{ width: `${pct}%`, background: 'linear-gradient(90deg,#7c3aed,#a78bfa)' }} />
          </div>
          <span className="text-sm font-black tabular-nums shrink-0 text-white">{pct}%</span>
        </div>

        {pct < 100 && (
          <p className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>
            {missing.length} section{missing.length !== 1 ? 's' : ''} still to complete — a fuller profile unlocks better AI job matches.
          </p>
        )}

        {/* Next action */}
        {nextAction && (
          <Link to={nextAction.href}>
            <div className="flex items-start gap-2.5 rounded-xl p-3 transition-colors cursor-pointer"
              style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)' }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(124,58,237,0.15)'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'rgba(124,58,237,0.1)'}>
              <div className="h-7 w-7 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                style={{ background: 'rgba(124,58,237,0.25)', color: '#a78bfa' }}>
                {nextAction.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-white">Next: {nextAction.label}</p>
                <p className="text-xs mt-0.5 text-pretty" style={{ color: 'rgba(255,255,255,0.45)' }}>{nextAction.incomplete_tip}</p>
              </div>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: '#a78bfa' }} />
            </div>
          </Link>
        )}

        {/* Toggle */}
        <button
          onClick={() => setExpanded(e => !e)}
          className="flex w-full items-center justify-between text-xs transition-colors pt-1"
          style={{ color: 'rgba(255,255,255,0.35)' }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.6)'}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.35)'}
        >
          <span>{expanded ? 'Hide' : 'Show'} all sections ({sections.filter(s => s.complete).length}/{sections.length} done)</span>
          {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>

        {expanded && (
          <div className="space-y-1.5 pt-1">
            {sections.map(sec => (
              <div key={sec.key} className="flex items-center gap-2.5">
                {sec.complete
                  ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0" style={{ color: '#34d399' }} />
                  : <Circle className="h-3.5 w-3.5 shrink-0" style={{ color: 'rgba(255,255,255,0.2)' }} />}
                <div className="flex-1 min-w-0 flex items-center justify-between gap-2">
                  <span className={`text-xs ${sec.complete ? 'line-through' : 'text-white'}`}
                    style={{ color: sec.complete ? 'rgba(255,255,255,0.3)' : undefined }}>
                    {sec.label}
                  </span>
                  {!sec.complete && (
                    <Link to={sec.href}>
                      <button className="h-5 px-1.5 text-xs rounded shrink-0 transition-colors"
                        style={{ color: '#a78bfa' }}>Fix →</button>
                    </Link>
                  )}
                </div>
                <span className="text-[10px] tabular-nums shrink-0" style={{ color: 'rgba(255,255,255,0.25)' }}>+{sec.weight}%</span>
              </div>
            ))}
          </div>
        )}

        {pct === 100 && (
          <div className="flex items-center gap-2 text-xs font-medium pt-1" style={{ color: '#34d399' }}>
            <CheckCircle2 className="h-4 w-4" />
            Your profile is 100% complete — great work!
          </div>
        )}
      </div>
    </div>
  );
}

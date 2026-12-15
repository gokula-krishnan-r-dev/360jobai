import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/db/supabase';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, ArrowRight, Zap, Star, Target, Sparkles, Brain, Gift } from 'lucide-react';

interface MicroTask {
  id: string;
  title: string;
  reward_amount: number;
  estimated_minutes: number;
  category: string;
  created_at: string;
  participants_needed: number;
  participants_completed: number;
}

// Vivid per-category colour palettes (gradient + icon + accent)
const CATEGORY_STYLES: Record<string, { gradient: string; border: string; icon: React.ReactNode; badge: string; pill: string }> = {
  'App Testing':    { gradient: 'from-violet-600/20 via-purple-500/10 to-transparent', border: 'border-violet-500/40', icon: <Zap className="h-4 w-4 text-violet-400" />,   badge: 'bg-violet-500/20 text-violet-300 border-violet-500/30', pill: 'bg-violet-500' },
  'Reviews':        { gradient: 'from-amber-500/20 via-yellow-400/10 to-transparent',  border: 'border-amber-400/40',  icon: <Star className="h-4 w-4 text-amber-400" />,     badge: 'bg-amber-500/20 text-amber-300 border-amber-400/30',   pill: 'bg-amber-400' },
  'Data Entry':     { gradient: 'from-sky-600/20 via-blue-500/10 to-transparent',       border: 'border-sky-500/40',    icon: <Target className="h-4 w-4 text-sky-400" />,      badge: 'bg-sky-500/20 text-sky-300 border-sky-500/30',         pill: 'bg-sky-500' },
  'Surveys':        { gradient: 'from-emerald-600/20 via-green-500/10 to-transparent',  border: 'border-emerald-500/40',icon: <Sparkles className="h-4 w-4 text-emerald-400" />,badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',pill:'bg-emerald-500'},
  'AI Training':    { gradient: 'from-pink-600/20 via-rose-500/10 to-transparent',      border: 'border-pink-500/40',   icon: <Brain className="h-4 w-4 text-pink-400" />,      badge: 'bg-pink-500/20 text-pink-300 border-pink-500/30',       pill: 'bg-pink-500' },
  'Transcription':  { gradient: 'from-orange-600/20 via-red-500/10 to-transparent',    border: 'border-orange-500/40', icon: <Gift className="h-4 w-4 text-orange-400" />,     badge: 'bg-orange-500/20 text-orange-300 border-orange-500/30', pill: 'bg-orange-500' },
};
const DEFAULT_STYLE = CATEGORY_STYLES['App Testing'];

function getCategoryStyle(cat: string) {
  return CATEGORY_STYLES[cat] ?? DEFAULT_STYLE;
}

// How many cards to show per rotation window
const PAGE_SIZE = 6;

export default function MicroTaskFeedSection() {
  const [allTasks, setAllTasks] = useState<MicroTask[]>([]);
  const [visibleTasks, setVisibleTasks] = useState<MicroTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [fadeIn, setFadeIn] = useState(true);
  const pageRef = useRef(0);

  // Initial fetch + realtime subscription
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const now = new Date();
        const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
        const { data } = await supabase
          .from('micro_tasks')
          .select('id, title, reward_amount, estimated_minutes, category, created_at, participants_needed, participants_completed')
          .eq('status', 'active')
          .gte('created_at', firstDayOfMonth)
          .order('created_at', { ascending: false })
          .limit(60);
        const tasks = data ?? [];
        setAllTasks(tasks);
        setVisibleTasks(tasks.slice(0, PAGE_SIZE));
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();

    const channel = supabase
      .channel('micro_tasks_feed_v2')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'micro_tasks' }, () => fetchTasks())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  // Rotate visible tasks every 60 seconds with a fade transition
  useEffect(() => {
    if (allTasks.length <= PAGE_SIZE) return;
    const timer = setInterval(() => {
      setFadeIn(false);
      setTimeout(() => {
        pageRef.current = (pageRef.current + 1) % Math.ceil(allTasks.length / PAGE_SIZE);
        const start = pageRef.current * PAGE_SIZE;
        setVisibleTasks(allTasks.slice(start, start + PAGE_SIZE));
        setFadeIn(true);
      }, 300); // fade out 300ms then swap
    }, 60_000);
    return () => clearInterval(timer);
  }, [allTasks]);

  if (loading || visibleTasks.length === 0) return null;

  // Stat counters for the header bar
  const totalRewards = visibleTasks.reduce((s, t) => s + t.reward_amount, 0);
  const nextRotateSecs = 59; // cosmetic countdown label

  return (
    <section style={{ background: '#0d0820' }} className="py-10">
      <div className="mx-auto max-w-lg px-4 md:max-w-5xl">

        {/* ── LIVE banner bar ── */}
        <div className="flex items-center justify-between mb-5 rounded-2xl px-4 py-3"
          style={{ background: 'rgba(124,58,237,0.18)', border: '1px solid rgba(124,58,237,0.35)' }}>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-black"
              style={{ background: '#7c3aed', color: '#fff' }}>
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
              LIVE
            </span>
            <span className="text-sm font-bold text-white">LIVE – ROTATES EVERY MINUTE</span>
          </div>
          <button onClick={() => {}} className="h-8 w-8 rounded-full flex items-center justify-center transition-colors"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
            <ArrowRight className="h-4 w-4 rotate-90" style={{ color: 'rgba(255,255,255,0.5)' }} />
          </button>
        </div>

        {/* ── Section heading ── */}
        <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-1">Live Micro Tasks</h2>
        <p className="text-sm mb-6" style={{ color: 'rgba(255,255,255,0.45)' }}>
          Quick tasks · instant rewards · updated every minute
        </p>

        {/* ── 4-stat summary bar ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-6">
          {[
            { iconBg: 'rgba(124,58,237,0.25)', emoji: '☑', label: 'Live Tasks',    value: `${visibleTasks.length}+` },
            { iconBg: 'rgba(37,99,235,0.25)',  emoji: '⏱', label: 'Next rotate',  value: `${nextRotateSecs}s` },
            { iconBg: 'rgba(22,163,74,0.25)',  emoji: '🎁', label: 'Rewards paid', value: `₹${(totalRewards / 1000).toFixed(1)}K+` },
            { iconBg: 'rgba(234,88,12,0.25)',  emoji: '👥', label: 'Active users', value: '872' },
          ].map(s => (
            <div key={s.label} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <div className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0 text-lg"
                style={{ background: s.iconBg }}>
                {s.emoji}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-black text-white tabular-nums leading-none">{s.value}</p>
                <p className="text-[11px] mt-0.5 text-nowrap" style={{ color: 'rgba(255,255,255,0.45)' }}>{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ── Task cards ── */}
        <div className="space-y-4 transition-opacity duration-300" style={{ opacity: fadeIn ? 1 : 0 }}>
          {visibleTasks.map((task, idx) => {
            const style = getCategoryStyle(task.category);
            const pct = Math.min(100, Math.round((task.participants_completed / Math.max(1, task.participants_needed)) * 100));
            // accent color per category
            const accentColors: Record<string, { bg: string; border: string; text: string; bar: string }> = {
              'App Testing':   { bg: 'rgba(124,58,237,0.18)', border: 'rgba(124,58,237,0.45)', text: '#a78bfa', bar: '#7c3aed' },
              'Reviews':       { bg: 'rgba(234,88,12,0.18)',  border: 'rgba(234,88,12,0.45)',  text: '#fb923c', bar: '#ea580c' },
              'Data Entry':    { bg: 'rgba(37,99,235,0.18)',  border: 'rgba(37,99,235,0.45)',  text: '#60a5fa', bar: '#2563eb' },
              'Surveys':       { bg: 'rgba(22,163,74,0.18)',  border: 'rgba(22,163,74,0.45)',  text: '#4ade80', bar: '#16a34a' },
              'AI Training':   { bg: 'rgba(219,39,119,0.18)', border: 'rgba(219,39,119,0.45)', text: '#f472b6', bar: '#db2777' },
              'Transcription': { bg: 'rgba(234,88,12,0.18)',  border: 'rgba(234,88,12,0.45)',  text: '#fb923c', bar: '#ea580c' },
            };
            const accent = accentColors[task.category] ?? accentColors['App Testing'];
            return (
              <Link key={task.id} to="/live-marketplace">
                <div className="relative rounded-2xl p-4 flex items-start gap-4 hover:scale-[1.01] transition-all duration-200 cursor-pointer"
                  style={{ background: accent.bg, border: `1px solid ${accent.border}`, animationDelay: `${idx * 0.06}s` }}>

                  {/* Left: category icon */}
                  <div className="h-12 w-12 rounded-xl flex items-center justify-center shrink-0 text-xl"
                    style={{ background: 'rgba(255,255,255,0.08)', border: `1px solid ${accent.border}` }}>
                    {style.icon}
                  </div>

                  {/* Middle: info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold"
                        style={{ background: 'rgba(255,255,255,0.1)', color: accent.text }}>
                        {task.category}
                      </span>
                      <span className="text-[11px] ml-auto" style={{ color: 'rgba(255,255,255,0.35)' }}>This Month</span>
                    </div>
                    <h3 className="font-bold text-white text-base leading-snug line-clamp-1">{task.title}</h3>
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-sm font-black"
                        style={{ background: 'rgba(0,0,0,0.3)', color: accent.text }}>
                        ₹ {task.reward_amount}
                      </span>
                      <span className="flex items-center gap-1 text-xs" style={{ color: 'rgba(255,255,255,0.45)' }}>
                        <Clock className="h-3.5 w-3.5" />{task.estimated_minutes}m
                      </span>
                    </div>
                    {/* Progress bar */}
                    <div className="mt-2.5">
                      <div className="w-full rounded-full h-1.5 overflow-hidden" style={{ background: 'rgba(255,255,255,0.1)' }}>
                        <div className="h-1.5 rounded-full transition-all" style={{ width: `${pct}%`, background: accent.bar }} />
                      </div>
                      <div className="flex justify-between mt-1">
                        <span className="text-[10px]" style={{ color: 'rgba(255,255,255,0.35)' }}>
                          {task.participants_completed} / {task.participants_needed} filled
                        </span>
                        <span className="text-[10px]" style={{ color: 'rgba(255,255,255,0.35)' }}>{pct}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* CTA */}
        <div className="mt-5 flex justify-center md:justify-end">
          <Link to="/live-marketplace"
            className="inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold transition-all"
            style={{ background: 'rgba(124,58,237,0.25)', border: '1px solid rgba(167,139,250,0.35)', color: '#c4b5fd' }}>
            View All Tasks <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Handshake, Send, Sparkles, Activity, ArrowRight, Star } from 'lucide-react';
import { supabase } from '@/db/supabase';
import { useRealtimeChannel } from '@/hooks/useRealtimeChannel';

// ── Types ──────────────────────────────────────────────────────────────────────
interface FeedItem {
  id: string;
  type: 'booking' | 'enquiry' | 'skill';
  text: string;
  time: Date;
  isNew: boolean;
}

function timeAgo(d: Date) {
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (s < 60)  return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  return `${Math.floor(s / 3600)}h ago`;
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function RmsLiveFeedSection() {
  const [items, setItems]           = useState<FeedItem[]>([]);
  const feedInitialized             = useRef(false);

  // Seed on mount from recent DB rows
  useEffect(() => {
    if (feedInitialized.current) return;
    feedInitialized.current = true;

    const seed = async () => {
      const [{ data: bookings }, { data: enquiries }, { data: skills }] = await Promise.all([
        supabase
          .from('rms_bookings')
          .select('id, created_at, rms_skills(title), profiles!customer_id(full_name)')
          .order('created_at', { ascending: false })
          .limit(3),
        supabase
          .from('rms_enquiries')
          .select('id, created_at, rms_skills(title), profiles!customer_id(full_name)')
          .order('created_at', { ascending: false })
          .limit(3),
        supabase
          .from('rms_skills')
          .select('id, created_at, title, profiles!provider_id(full_name)')
          .order('created_at', { ascending: false })
          .limit(3),
      ]);

      const list: FeedItem[] = [];

      (bookings ?? []).forEach((b: Record<string, unknown>) => {
        const customer = (b.profiles as { full_name?: string } | null)?.full_name;
        const title    = (b.rms_skills as { title?: string } | null)?.title;
        if (!customer || !title) return;
        list.push({ id: `b-${b.id}`, type: 'booking', text: `${customer.split(' ')[0]} just hired for "${title}"`, time: new Date(b.created_at as string), isNew: false });
      });

      (enquiries ?? []).forEach((e: Record<string, unknown>) => {
        const customer = (e.profiles as { full_name?: string } | null)?.full_name;
        const title    = (e.rms_skills as { title?: string } | null)?.title;
        if (!customer || !title) return;
        list.push({ id: `e-${e.id}`, type: 'enquiry', text: `${customer.split(' ')[0]} sent an enquiry for "${title}"`, time: new Date(e.created_at as string), isNew: false });
      });

      (skills ?? []).forEach((s: Record<string, unknown>) => {
        const provider = (s.profiles as { full_name?: string } | null)?.full_name;
        if (!provider || !s.title) return;
        list.push({ id: `s-${s.id}`, type: 'skill', text: `${provider.split(' ')[0]} listed a new skill: "${s.title as string}"`, time: new Date(s.created_at as string), isNew: false });
      });

      list.sort((a, b) => b.time.getTime() - a.time.getTime());
      setItems(list.slice(0, 8));
    };

    seed().catch(() => {});
  }, []);

  // Realtime: new booking
  useRealtimeChannel('home-rms-bookings', [
    {
      event: 'INSERT', table: 'rms_bookings',
      callback: async (payload) => {
        const newId = (payload.new as { id?: string }).id;
        if (!newId) return;
        const { data } = await supabase
          .from('rms_bookings')
          .select('id, created_at, rms_skills(title), profiles!customer_id(full_name)')
          .eq('id', newId).maybeSingle();
        if (!data) return;
        const d = data as Record<string, unknown>;
        const customer = (d.profiles as { full_name?: string } | null)?.full_name;
        const title    = (d.rms_skills as { title?: string } | null)?.title;
        if (!customer || !title) return;
        const item: FeedItem = { id: `b-${newId}`, type: 'booking', text: `${customer.split(' ')[0]} just hired for "${title}"`, time: new Date(), isNew: true };
        setItems(prev => [item, ...prev].slice(0, 10));
        setTimeout(() => setItems(prev => prev.map(f => f.id === item.id ? { ...f, isNew: false } : f)), 8000);
      },
    },
  ]);

  // Realtime: new skill listed
  useRealtimeChannel('home-rms-skills', [
    {
      event: 'INSERT', table: 'rms_skills',
      callback: async (payload) => {
        const newId = (payload.new as { id?: string }).id;
        if (!newId) return;
        const { data } = await supabase
          .from('rms_skills')
          .select('id, created_at, title, profiles!provider_id(full_name)')
          .eq('id', newId).maybeSingle();
        if (!data) return;
        const d = data as Record<string, unknown>;
        const provider = (d.profiles as { full_name?: string } | null)?.full_name;
        if (!provider || !d.title) return;
        const item: FeedItem = { id: `s-${newId}`, type: 'skill', text: `${provider.split(' ')[0]} listed a new skill: "${d.title as string}"`, time: new Date(), isNew: true };
        setItems(prev => [item, ...prev].slice(0, 10));
        setTimeout(() => setItems(prev => prev.map(f => f.id === item.id ? { ...f, isNew: false } : f)), 8000);
      },
    },
  ]);

  // Realtime: new enquiry
  useRealtimeChannel('home-rms-enquiries', [
    {
      event: 'INSERT', table: 'rms_enquiries',
      callback: async (payload) => {
        const newId = (payload.new as { id?: string }).id;
        if (!newId) return;
        const { data } = await supabase
          .from('rms_enquiries')
          .select('id, created_at, rms_skills(title), profiles!customer_id(full_name)')
          .eq('id', newId).maybeSingle();
        if (!data) return;
        const d = data as Record<string, unknown>;
        const customer = (d.profiles as { full_name?: string } | null)?.full_name;
        const title    = (d.rms_skills as { title?: string } | null)?.title;
        if (!customer || !title) return;
        const item: FeedItem = { id: `e-${newId}`, type: 'enquiry', text: `${customer.split(' ')[0]} sent an enquiry for "${title}"`, time: new Date(), isNew: true };
        setItems(prev => [item, ...prev].slice(0, 10));
        setTimeout(() => setItems(prev => prev.map(f => f.id === item.id ? { ...f, isNew: false } : f)), 8000);
      },
    },
  ]);

  if (!items.length) return null;

  return (
    <section className="py-12">
      <div className="mx-auto max-w-6xl px-4 md:px-6">

        {/* Header */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Activity className="h-4.5 w-4.5 text-primary" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold">Rent‑a‑Skill Live Feed</h2>
                <span className="inline-flex items-center gap-1 rounded-full border border-success/30 bg-success/10 px-2 py-0.5 text-[10px] font-semibold text-success uppercase tracking-wide">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
                  </span>
                  Live
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">Real‑time bookings, enquiries &amp; new skill listings</p>
            </div>
          </div>
          <Link to="/rent-my-skill">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs">
              <Star className="h-3 w-3 text-primary" /> Explore Rent‑a‑Skill <ArrowRight className="h-3 w-3" />
            </Button>
          </Link>
        </div>

        {/* Feed list */}
        <div className="space-y-2">
          <AnimatePresence initial={false}>
            {items.map(item => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                transition={{ duration: 0.22 }}
                className={`flex items-center gap-3 rounded-xl border px-4 py-3 transition-colors ${
                  item.isNew ? 'border-success/40 bg-success/5' : 'border-border bg-card/60'
                }`}
              >
                {/* Icon */}
                <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                  item.type === 'booking'
                    ? 'bg-primary/10 text-primary'
                    : item.type === 'enquiry'
                      ? 'bg-accent/10 text-accent'
                      : 'bg-success/10 text-success'
                }`}>
                  {item.type === 'booking'  && <Handshake className="h-4 w-4" />}
                  {item.type === 'enquiry'  && <Send className="h-4 w-4" />}
                  {item.type === 'skill'    && <Sparkles className="h-4 w-4" />}
                </div>

                {/* Text */}
                <p className="flex-1 min-w-0 text-sm truncate">{item.text}</p>

                {/* Time + new badge */}
                <div className="flex items-center gap-2 shrink-0">
                  {item.isNew && (
                    <span className="text-[10px] font-bold text-success bg-success/10 border border-success/30 rounded-full px-2 py-0.5">
                      NEW
                    </span>
                  )}
                  <span className="text-[11px] text-muted-foreground tabular-nums">{timeAgo(item.time)}</span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

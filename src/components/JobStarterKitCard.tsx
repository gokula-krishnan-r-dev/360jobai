import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useMotionValue, useTransform, animate } from 'framer-motion';
import { Lock, Unlock, Gift, ChevronRight, Briefcase, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/db/supabase';
import { useAuth } from '@/contexts/AuthContext';

const REQUIRED = 10;

// ── Circular progress SVG ────────────────────────────────────────────────────
function CircularProgress({ progress, count, total }: { progress: number; count: number; total: number }) {
  const radius = 64;
  const stroke = 6;
  const norm = radius - stroke / 2;
  const circ = 2 * Math.PI * norm;
  const dash = circ * Math.min(progress, 1);

  return (
    <div className="relative flex items-center justify-center">
      <svg width={radius * 2 + stroke} height={radius * 2 + stroke} className="-rotate-90">
        {/* Track */}
        <circle
          cx={radius + stroke / 2}
          cy={radius + stroke / 2}
          r={norm}
          fill="none"
          stroke="hsl(270 60% 25% / 0.35)"
          strokeWidth={stroke}
        />
        {/* Progress arc */}
        <motion.circle
          cx={radius + stroke / 2}
          cy={radius + stroke / 2}
          r={norm}
          fill="none"
          stroke="url(#arcGrad)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${circ}`}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ - dash }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />
        <defs>
          <linearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="hsl(270 80% 65%)" />
            <stop offset="100%" stopColor="hsl(285 85% 75%)" />
          </linearGradient>
        </defs>
      </svg>
      {/* Center label */}
      <div className="absolute flex flex-col items-center justify-center">
        <div className="flex items-end gap-0.5 leading-none">
          <motion.span
            key={count}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-extrabold text-white tabular-nums"
          >
            {count}
          </motion.span>
          <span className="text-lg font-bold text-white/40 mb-0.5">/{total}</span>
        </div>
        <span className="text-[9px] font-semibold tracking-widest text-white/50 uppercase mt-1">Jobs</span>
      </div>
    </div>
  );
}

// ── Animated progress bar ────────────────────────────────────────────────────
function PremiumProgressBar({ pct }: { pct: number }) {
  return (
    <div className="w-full h-2 rounded-full bg-white/8 overflow-hidden relative">
      <motion.div
        className="h-full rounded-full"
        style={{
          background: 'linear-gradient(90deg, hsl(270 80% 55%), hsl(285 85% 70%), hsl(270 80% 65%))',
          backgroundSize: '200% 100%',
        }}
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(pct * 100, 100)}%` }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
      />
      {/* Shimmer */}
      <div
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, hsl(0 0% 100% / 0.15) 50%, transparent 100%)',
          animation: 'shimmer-bar 2s ease-in-out infinite',
        }}
      />
    </div>
  );
}

// ── Celebration particles ────────────────────────────────────────────────────
const PARTICLES = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  angle: (i / 16) * 360,
  color: i % 3 === 0 ? '#a855f7' : i % 3 === 1 ? '#c084fc' : '#f0abfc',
}));

function CelebrationBurst() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
      {PARTICLES.map(p => (
        <motion.div
          key={p.id}
          className="absolute rounded-full"
          style={{
            width: 4,
            height: 4,
            background: p.color,
            top: '50%',
            left: '50%',
          }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0 }}
          animate={{
            x: Math.cos((p.angle * Math.PI) / 180) * 120,
            y: Math.sin((p.angle * Math.PI) / 180) * 120,
            opacity: [1, 1, 0],
            scale: [0, 1.5, 0.8],
          }}
          transition={{ duration: 1.2, ease: 'easeOut', delay: 0.1 }}
        />
      ))}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function JobStarterKitCard() {
  const { user } = useAuth();
  const [count, setCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const prevUnlocked = useRef(false);
  const [burst, setBurst] = useState(false);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    (async () => {
      const { data, error } = await supabase.rpc('get_my_verified_jobs_count');
      if (!error && typeof data === 'number') setCount(data);
      setLoading(false);
    })();
  }, [user]);

  const unlocked = count >= REQUIRED;
  const pct = Math.min(count / REQUIRED, 1);
  const remaining = Math.max(REQUIRED - count, 0);

  // Trigger burst once on unlock
  useEffect(() => {
    if (unlocked && !prevUnlocked.current) {
      setBurst(true);
      setTimeout(() => setBurst(false), 1400);
    }
    prevUnlocked.current = unlocked;
  }, [unlocked]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`relative rounded-3xl overflow-hidden ${unlocked ? 'starter-kit-unlocked' : ''}`}
      style={{
        background:
          'linear-gradient(145deg, hsl(260 22% 6%), hsl(265 28% 10%), hsl(268 45% 14%))',
        border: unlocked
          ? '1.5px solid hsl(270 80% 60% / 0.7)'
          : '1px solid hsl(270 50% 30% / 0.4)',
        boxShadow: unlocked
          ? '0 0 0 1px hsl(270 80% 60%/0.15), 0 0 40px hsl(270 80% 55%/0.25), 0 0 80px hsl(285 75%60%/0.12), 0 8px 32px hsl(0 0% 0%/0.5)'
          : '0 0 0 1px hsl(270 50%30%/0.1), 0 8px 32px hsl(0 0% 0%/0.45)',
      }}
    >
      {/* Animated gradient border on unlock */}
      {unlocked && (
        <div
          className="absolute inset-0 rounded-3xl pointer-events-none"
          style={{
            background:
              'conic-gradient(from 0deg, hsl(270 80% 60%), hsl(285 85% 70%), hsl(300 75% 65%), hsl(270 80% 60%))',
            padding: 1.5,
            WebkitMask:
              'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            WebkitMaskComposite: 'xor',
            maskComposite: 'exclude',
            animation: 'border-spin 3s linear infinite',
          }}
        />
      )}

      {/* Background orbs */}
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute rounded-full"
          style={{
            width: 260,
            height: 260,
            top: -80,
            right: -60,
            background: 'radial-gradient(circle, hsl(270 80% 50% / 0.18), transparent 70%)',
            filter: 'blur(40px)',
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            width: 180,
            height: 180,
            bottom: -40,
            left: -30,
            background: 'radial-gradient(circle, hsl(285 75% 55% / 0.12), transparent 70%)',
            filter: 'blur(30px)',
          }}
        />
      </div>

      {burst && <CelebrationBurst />}

      <div className="relative z-10 p-5 flex flex-col gap-5">

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div
              className="flex h-7 w-7 items-center justify-center rounded-lg shrink-0"
              style={{ background: 'hsl(270 80% 55% / 0.18)', border: '1px solid hsl(270 80% 60% / 0.35)' }}
            >
              <Trophy className="h-3.5 w-3.5 text-purple-300" />
            </div>
            <span className="text-[11px] font-extrabold tracking-widest text-purple-300/80 uppercase">
              Your Progress
            </span>
          </div>
          <AnimatePresence mode="wait">
            {unlocked ? (
              <motion.div
                key="unlocked"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex items-center gap-1.5 rounded-full px-3 py-1"
                style={{
                  background: 'hsl(270 80% 55% / 0.2)',
                  border: '1px solid hsl(270 80% 60% / 0.5)',
                  boxShadow: '0 0 12px hsl(270 80% 55% / 0.3)',
                }}
              >
                <Unlock className="h-3 w-3 text-purple-300" />
                <span className="text-[10px] font-bold text-purple-200 uppercase tracking-wide">Unlocked</span>
              </motion.div>
            ) : (
              <motion.div
                key="locked"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
              >
                <span className="text-xs font-semibold text-purple-300">
                  {unlocked ? 'Great Start!' : 'Great Start!'}{' '}
                  <span className="text-white font-bold">You're on your way.</span>
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Progress zone ──────────────────────────────────────────────── */}
        {loading ? (
          <div className="flex justify-center py-6">
            <div className="h-8 w-8 rounded-full border-2 border-purple-500/40 border-t-purple-400 animate-spin" />
          </div>
        ) : (
          <>
            {/* Ring + right content */}
            <div className="flex items-center gap-5">
              {/* Circular ring */}
              <div className="shrink-0 flex flex-col items-center gap-1">
                <CircularProgress progress={pct} count={count} total={REQUIRED} />
                <span className="text-[10px] text-white/40 text-center">Jobs Completed</span>
              </div>

              {/* Right: description + milestone stepper */}
              <div className="flex-1 min-w-0 flex flex-col gap-3">
                <p className="text-xs text-white/55 text-pretty leading-relaxed">
                  Complete <span className="text-white font-semibold">{REQUIRED} verified jobs</span> to
                  unlock your rewards.
                </p>

                {/* Milestone stepper (1–10 dots) */}
                <div className="flex items-center gap-0">
                  {Array.from({ length: REQUIRED }, (_, i) => i + 1).map(n => {
                    const reached = count >= n;
                    const isCurrent = count === n - 1 || (n === 1 && count === 0);
                    return (
                      <React.Fragment key={n}>
                        <div className="flex flex-col items-center gap-0.5">
                          <motion.div
                            animate={reached ? { scale: [1, 1.3, 1] } : {}}
                            transition={{ duration: 0.4 }}
                            className="h-2.5 w-2.5 rounded-full relative"
                            style={{
                              background: reached
                                ? 'linear-gradient(135deg, hsl(270 80% 60%), hsl(285 85% 70%))'
                                : isCurrent
                                  ? 'hsl(270 80% 55% / 0.5)'
                                  : 'hsl(270 40% 20% / 0.7)',
                              border: reached
                                ? '1.5px solid hsl(270 80% 70% / 0.7)'
                                : '1px solid hsl(270 50% 30% / 0.4)',
                              boxShadow: reached ? '0 0 6px hsl(270 80% 55% / 0.5)' : 'none',
                            }}
                          >
                            {isCurrent && !reached && (
                              <span
                                className="absolute -top-4 left-1/2 -translate-x-1/2 text-[9px] font-extrabold text-purple-300 tabular-nums"
                              >
                                {n}
                              </span>
                            )}
                          </motion.div>
                          {(n === 1 || n === 5 || n === 10) && (
                            <span className="text-[8px] text-white/25 tabular-nums">{n}</span>
                          )}
                        </div>
                        {n < REQUIRED && (
                          <div
                            className="h-px flex-1"
                            style={{
                              background: count > n
                                ? 'linear-gradient(90deg, hsl(270 80% 60%), hsl(285 85% 70%))'
                                : 'hsl(270 50% 25% / 0.4)',
                              minWidth: 4,
                            }}
                          />
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Stats row */}
            <div
              className="grid grid-cols-2 gap-3 rounded-xl p-3"
              style={{ background: 'hsl(0 0% 100% / 0.03)', border: '1px solid hsl(270 50% 25% / 0.3)' }}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                  style={{ background: 'hsl(270 80% 55% / 0.14)', border: '1px solid hsl(270 80% 60% / 0.25)' }}
                >
                  <Briefcase className="h-3.5 w-3.5 text-purple-400" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] text-white/40">Verified Jobs Completed</p>
                  <p className="text-sm font-extrabold text-white tabular-nums">{count} Jobs</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                  style={{ background: 'hsl(270 80% 55% / 0.14)', border: '1px solid hsl(270 80% 60% / 0.25)' }}
                >
                  <Gift className="h-3.5 w-3.5 text-purple-400" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] text-white/40">Next Reward Unlocks</p>
                  <p className="text-sm font-extrabold text-purple-400 tabular-nums">At {REQUIRED} Jobs</p>
                </div>
              </div>
            </div>

            {/* CTA */}
            <AnimatePresence mode="wait">
              {unlocked ? (
                <motion.div
                  key="unlock-cta"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                >
                  <Link to="/starter-kit/unlock">
                    <Button
                      className="w-full gap-2 font-bold text-sm h-11 rounded-xl relative overflow-hidden"
                      style={{
                        background: 'linear-gradient(135deg, hsl(270 80% 55%), hsl(285 85% 65%))',
                        boxShadow: '0 0 20px hsl(270 80% 55% / 0.4), 0 4px 16px hsl(0 0% 0% / 0.4)',
                        border: '1px solid hsl(270 80% 70% / 0.4)',
                      }}
                    >
                      <Unlock className="h-4 w-4" />
                      Unlock Your Kit Now
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </Link>
                </motion.div>
              ) : (
                <motion.div
                  key="complete-cta"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                >
                  <Link to="/freelance">
                    <Button
                      variant="ghost"
                      className="w-full gap-2 font-semibold text-sm h-10 px-5 rounded-xl"
                      style={{
                        border: '1px solid hsl(270 60% 40% / 0.45)',
                        background: 'hsl(270 60% 35% / 0.12)',
                        color: 'hsl(270 80% 80%)',
                      }}
                    >
                      <Briefcase className="h-4 w-4" />
                      Browse & Complete Jobs
                      <ChevronRight className="h-4 w-4 ml-0.5" />
                    </Button>
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </div>
    </motion.div>
  );
}

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Gift, Laptop, Smartphone, Heart, Lock, ChevronRight,
  Shield, CreditCard, Award, ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import MainLayout from '@/components/layouts/MainLayout';
import PageMeta from '@/components/common/PageMeta';
import JobStarterKitCard from '@/components/JobStarterKitCard';
import { buildBreadcrumbJsonLd } from '@/lib/seo';

// ── Reward product data ──────────────────────────────────────────────────────
const REWARDS = [
  {
    id: 'laptop',
    category: 'LAPTOP REWARD',
    name: 'MacBook Air',
    subtitle: 'M2 Chip',
    image: 'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_7907e237-6e97-42a4-ae7d-7f43e662a622.jpg',
    specs: [
      { icon: <Laptop className="h-3.5 w-3.5" />, text: '13.6" Liquid Retina Display' },
      { icon: <Award className="h-3.5 w-3.5" />, text: '8GB Unified Memory' },
      { icon: <Shield className="h-3.5 w-3.5" />, text: '256GB SSD Storage' },
    ],
    emi: true,
    unlock: 10,
    href: '/starter-kit/device/laptop',
  },
  {
    id: 'smartphone',
    category: 'SMARTPHONE REWARD',
    name: 'iPhone 15',
    subtitle: '128GB',
    image: 'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_fc9c3c82-6643-4f13-8908-25a979b771fc.jpg',
    specs: [
      { icon: <Smartphone className="h-3.5 w-3.5" />, text: '6.1" Super Retina XDR Display' },
      { icon: <Award className="h-3.5 w-3.5" />, text: '48MP Main Camera' },
      { icon: <Shield className="h-3.5 w-3.5" />, text: 'A16 Bionic Chip' },
    ],
    emi: true,
    unlock: 10,
    href: '/starter-kit/device/smartphone',
  },
];

// ── Feature pills ────────────────────────────────────────────────────────────
const FEATURES = [
  { icon: <Award className="h-4 w-4" />, label: 'Premium', sub: 'Rewards' },
  { icon: <Shield className="h-4 w-4" />, label: 'Secure', sub: '& Trusted' },
  { icon: <CreditCard className="h-4 w-4" />, label: 'EMI', sub: 'Options' },
];

// ── Reward card ──────────────────────────────────────────────────────────────
function RewardCard({ reward, index }: { reward: (typeof REWARDS)[0]; index: number }) {
  const [wishlisted, setWishlisted] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: 'easeOut', delay: 0.3 + index * 0.12 }}
      className="relative rounded-2xl overflow-hidden flex flex-col"
      style={{
        background: 'linear-gradient(145deg, hsl(260 22% 7%), hsl(265 28% 11%))',
        border: '1px solid hsl(270 50% 30% / 0.40)',
        boxShadow: '0 8px 32px hsl(0 0% 0% / 0.50)',
      }}
    >
      {/* Category badge */}
      <div className="flex items-start justify-between px-4 pt-4">
        <div
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1"
          style={{
            background: 'hsl(270 80% 55% / 0.18)',
            border: '1px solid hsl(270 80% 60% / 0.40)',
          }}
        >
          <span className="text-[10px] font-extrabold tracking-widest text-purple-300 uppercase">
            {reward.category}
          </span>
        </div>
        <button
          onClick={() => setWishlisted(v => !v)}
          className="flex h-8 w-8 items-center justify-center rounded-full transition-colors"
          style={{ background: 'hsl(0 0% 100% / 0.06)' }}
          aria-label="Wishlist"
        >
          <Heart
            className="h-4 w-4 transition-colors"
            fill={wishlisted ? 'hsl(270 80% 65%)' : 'none'}
            stroke={wishlisted ? 'hsl(270 80% 65%)' : 'hsl(0 0% 100% / 0.5)'}
          />
        </button>
      </div>

      {/* Content row: text left + image right */}
      <div className="flex items-center gap-3 px-4 pt-3 pb-4">
        {/* Left: name + specs */}
        <div className="flex-1 min-w-0 flex flex-col gap-2">
          <div>
            <h3 className="text-xl font-extrabold text-white leading-tight">{reward.name}</h3>
            <p className="text-sm font-semibold text-white/60">{reward.subtitle}</p>
          </div>
          <ul className="flex flex-col gap-1.5">
            {reward.specs.map((s, i) => (
              <li key={i} className="flex items-center gap-2 text-xs text-white/55">
                <span className="text-white/30 shrink-0">{s.icon}</span>
                {s.text}
              </li>
            ))}
          </ul>
          {reward.emi && (
            <div
              className="inline-flex items-center gap-1.5 self-start rounded-full px-2.5 py-1 mt-1"
              style={{
                background: 'hsl(270 80% 55% / 0.12)',
                border: '1px solid hsl(270 80% 60% / 0.30)',
              }}
            >
              <CreditCard className="h-3 w-3 text-purple-400" />
              <span className="text-[10px] font-bold text-purple-300 uppercase tracking-wide">EMI Available</span>
            </div>
          )}
        </div>

        {/* Right: product image */}
        <div
          className="shrink-0 rounded-xl overflow-hidden"
          style={{ width: 140, height: 140, background: 'hsl(270 40% 10%)' }}
        >
          <img
            src={reward.image}
            alt={reward.name}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>
      </div>

      {/* Unlock footer */}
      <div
        className="flex items-center justify-between px-4 py-3 mt-auto"
        style={{ borderTop: '1px solid hsl(270 50% 30% / 0.25)' }}
      >
        <div className="flex items-center gap-2">
          <Lock className="h-4 w-4 text-purple-400 shrink-0" />
          <div className="flex flex-col leading-tight">
            <span className="text-[11px] text-white/45">Unlock with</span>
            <span className="text-sm font-extrabold text-purple-400">{reward.unlock} Verified Jobs</span>
          </div>
        </div>
        <Link to={reward.href}>
          <button
            className="flex items-center gap-1.5 rounded-xl px-4 h-9 text-xs font-bold text-white transition-all hover:opacity-90"
            style={{
              background: 'hsl(0 0% 100% / 0.08)',
              border: '1px solid hsl(0 0% 100% / 0.14)',
            }}
          >
            View Details
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </Link>
      </div>
    </motion.div>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────
export default function StarterKitPage() {
  return (
    <MainLayout>
      <PageMeta
        title="Job Starter Kit | Earn Work Essentials | 360JobAI"
        description="Complete 10 verified freelance jobs on 360JobAI and unlock exclusive Laptop & Smartphone EMI options. Track your progress here."
        keywords="job starter kit, freelancer laptop EMI, freelancer smartphone, 360JobAI rewards"
        url="https://360jobai.com/starter-kit"
        jsonLd={buildBreadcrumbJsonLd([
          { name: 'Home', url: 'https://360jobai.com' },
          { name: 'Job Starter Kit' },
        ])}
      />

      <div
        className="min-h-screen w-full overflow-x-hidden"
        style={{
          background: 'linear-gradient(175deg, hsl(255 30% 4%) 0%, hsl(265 35% 7%) 40%, hsl(268 45% 11%) 100%)',
        }}
      >
        {/* Ambient background orb */}
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div
            className="absolute rounded-full"
            style={{
              width: 800,
              height: 800,
              top: -300,
              left: '50%',
              transform: 'translateX(-50%)',
              background: 'radial-gradient(circle, hsl(270 80% 55% / 0.12), transparent 65%)',
              filter: 'blur(80px)',
            }}
          />
          <div
            className="absolute rounded-full"
            style={{
              width: 350,
              height: 350,
              bottom: 100,
              right: -60,
              background: 'radial-gradient(circle, hsl(285 75% 60% / 0.08), transparent 70%)',
              filter: 'blur(50px)',
            }}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-2xl px-4 py-8 md:py-14 flex flex-col gap-6 md:gap-8">

          {/* ── Hero badge ───────────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, type: 'spring', bounce: 0.3 }}
            className="flex items-center"
          >
            <div
              className="inline-flex items-center gap-2 rounded-full px-4 py-2"
              style={{
                background: 'hsl(270 80% 55% / 0.15)',
                border: '1px solid hsl(270 80% 60% / 0.45)',
                boxShadow: '0 0 24px hsl(270 80% 55% / 0.20)',
              }}
            >
              <Gift className="h-4 w-4 text-purple-300" />
              <span className="text-xs font-extrabold text-purple-200 uppercase tracking-widest">
                Freelancer Reward Store
              </span>
            </div>
          </motion.div>

          {/* ── Hero title ───────────────────────────────────────────────── */}
          <div className="flex flex-col gap-2">
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: 'easeOut', delay: 0.08 }}
              className="text-3xl md:text-4xl font-extrabold text-white leading-tight tracking-tight text-balance"
            >
              The Job{' '}
              <span
                style={{
                  background: 'linear-gradient(90deg, hsl(270 80% 72%), hsl(290 85% 80%))',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Starter Kit
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: 'easeOut', delay: 0.14 }}
              className="text-sm md:text-base text-white/55 text-pretty max-w-md"
            >
              Complete <strong className="text-white/80">10 verified freelance jobs</strong> and
              unlock premium rewards.
            </motion.p>
          </div>

          {/* ── Feature pills row ─────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.2 }}
            className="flex items-center gap-4"
          >
            {FEATURES.map((f, i) => (
              <div key={i} className="flex items-center gap-2">
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-purple-300"
                  style={{ background: 'hsl(270 80% 55% / 0.14)', border: '1px solid hsl(270 80% 60% / 0.25)' }}
                >
                  {f.icon}
                </div>
                <div className="flex flex-col leading-tight">
                  <span className="text-[11px] font-bold text-white/80">{f.label}</span>
                  <span className="text-[10px] text-white/40">{f.sub}</span>
                </div>
                {i < FEATURES.length - 1 && (
                  <div className="ml-2 h-6 w-px bg-white/10" />
                )}
              </div>
            ))}
          </motion.div>

          {/* ── Reward product cards ──────────────────────────────────────── */}
          <div className="flex flex-col gap-4">
            {REWARDS.map((r, i) => (
              <RewardCard key={r.id} reward={r} index={i} />
            ))}
          </div>

          {/* ── Progress tracker (JobStarterKitCard) ─────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: 'easeOut', delay: 0.55 }}
          >
            <JobStarterKitCard />
          </motion.div>

          {/* ── Bottom CTA banner ─────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.68 }}
            className="relative rounded-2xl overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, hsl(260 30% 9%), hsl(268 45% 14%))',
              border: '1px solid hsl(270 50% 30% / 0.35)',
            }}
          >
            {/* Subtle orb inside banner */}
            <div
              className="pointer-events-none absolute -top-10 -right-10 rounded-full"
              style={{
                width: 160,
                height: 160,
                background: 'radial-gradient(circle, hsl(270 80% 55% / 0.18), transparent 70%)',
                filter: 'blur(30px)',
              }}
            />
            <div className="relative flex items-center gap-4 px-5 py-4">
              {/* Illustration placeholder */}
              <div
                className="shrink-0 flex items-center justify-center rounded-xl"
                style={{ width: 52, height: 52, background: 'hsl(270 80% 55% / 0.18)', border: '1px solid hsl(270 80% 60% / 0.3)' }}
              >
                <Gift className="h-6 w-6 text-purple-300" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-white">Complete Jobs &amp; Earn Rewards</p>
                <p className="text-xs text-white/45 text-pretty mt-0.5">
                  Browse jobs, complete projects and get closer to your dream rewards.
                </p>
              </div>
              <Link to="/freelance" className="shrink-0">
                <button
                  className="flex items-center gap-1.5 rounded-xl px-4 h-10 text-sm font-bold text-white transition-all hover:opacity-90 active:scale-95"
                  style={{
                    background: 'linear-gradient(135deg, hsl(270 80% 55%), hsl(285 85% 65%))',
                    boxShadow: '0 4px 16px hsl(270 80% 55% / 0.35)',
                  }}
                >
                  Browse Jobs
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </Link>
            </div>
          </motion.div>

          {/* ── Legal note ───────────────────────────────────────────────── */}
          <p className="text-[11px] text-white/25 text-center text-pretty px-4 pb-2">
            EMI/financing options are subject to KYC, eligibility and financing partner approval.
            360JobAI does not guarantee approval or specific terms.
          </p>

        </div>
      </div>
    </MainLayout>
  );
}

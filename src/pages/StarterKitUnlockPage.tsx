import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, type Variants } from 'framer-motion';
import { Laptop, Smartphone, ChevronRight, Lock, Sparkles, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layouts/MainLayout';
import PageMeta from '@/components/common/PageMeta';
import { supabase } from '@/db/supabase';
import { useAuth } from '@/contexts/AuthContext';

const REQUIRED = 10;

// ── Fade-up variant ──────────────────────────────────────────────────────────
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 32 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: 'easeOut', delay: i * 0.12 },
  }),
};

// ── Premium device category card ─────────────────────────────────────────────
function DeviceCategoryCard({
  icon,
  image,
  title,
  description,
  href,
  delay,
}: {
  icon: React.ReactNode;
  image: string;
  title: string;
  description: string;
  href: string;
  delay: number;
}) {
  return (
    <motion.div
      variants={fadeUp}
      custom={delay}
      initial="hidden"
      animate="show"
      whileHover={{ y: -6, scale: 1.01 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className="group relative flex flex-col gap-0 rounded-3xl overflow-hidden cursor-pointer"
      style={{
        background:
          'linear-gradient(160deg, hsl(260 22% 8%), hsl(265 28% 12%), hsl(268 45% 16%))',
        border: '1px solid hsl(270 50% 30% / 0.45)',
        boxShadow:
          '0 0 0 1px hsl(270 50% 30% / 0.1), 0 8px 32px hsl(0 0% 0% / 0.5)',
      }}
    >
      {/* Hover glow overlay */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-3xl"
        style={{
          background:
            'radial-gradient(ellipse at top, hsl(270 80% 50% / 0.14), transparent 60%)',
        }}
      />

      {/* Animated gradient border on hover */}
      <div
        className="absolute inset-0 rounded-3xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background:
            'conic-gradient(from 0deg, hsl(270 80% 60%), hsl(285 85% 70%), hsl(300 75% 65%), hsl(270 80% 60%))',
          padding: 1,
          WebkitMask:
            'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
        }}
      />

      {/* Top orb */}
      <div
        className="absolute pointer-events-none"
        style={{
          width: 200,
          height: 200,
          top: -60,
          right: -40,
          background:
            'radial-gradient(circle, hsl(270 80% 55% / 0.15), transparent 70%)',
          filter: 'blur(40px)',
        }}
      />

      {/* Device illustration area — real product photo */}
      <div className="relative w-full overflow-hidden" style={{ aspectRatio: '16/9' }}>
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {/* Purple tint overlay to keep brand feel */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, hsl(268 45% 14% / 0.35) 0%, hsl(265 28% 12% / 0.85) 100%)',
          }}
        />
        {/* Floating icon badge over photo */}
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-4 right-4"
        >
          <div
            className="flex items-center justify-center rounded-2xl"
            style={{
              width: 52,
              height: 52,
              background: 'hsl(270 80% 20% / 0.7)',
              border: '1px solid hsl(270 80% 60% / 0.5)',
              boxShadow: '0 0 20px hsl(270 80% 55% / 0.4)',
              backdropFilter: 'blur(12px)',
            }}
          >
            {icon}
          </div>
        </motion.div>
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col gap-4 p-6 pt-0">
        <div>
          <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
          <p className="text-sm text-white/60 text-pretty leading-relaxed">{description}</p>
        </div>

        <Link to={href}>
          <Button
            className="w-full gap-2 font-bold h-12 rounded-xl text-sm group-hover:shadow-lg transition-all duration-300"
            style={{
              background:
                'linear-gradient(135deg, hsl(270 80% 55%), hsl(285 85% 65%))',
              border: '1px solid hsl(270 80% 70% / 0.35)',
              boxShadow: '0 4px 16px hsl(270 80% 55% / 0.3)',
            }}
          >
            Explore {title}s
            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Button>
        </Link>
      </div>
    </motion.div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function StarterKitUnlockPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [count, setCount] = useState<number | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    (async () => {
      const { data, error } = await supabase.rpc('get_my_verified_jobs_count');
      if (error || typeof data !== 'number') { navigate('/bidding'); return; }
      setCount(data);
      if (data < REQUIRED) {
        navigate('/bidding?kit=locked');
      }
      setChecking(false);
    })();
  }, [user, navigate]);

  if (checking || count === null) {
    return (
      <MainLayout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="h-10 w-10 rounded-full border-2 border-purple-500/40 border-t-purple-400 animate-spin" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <PageMeta
        title="Job Starter Kit — Unlock Work Essentials | 360JobAI"
        description="You've completed 10 verified jobs. Choose your work essentials — laptop or smartphone EMI options."
      />

      {/* Page wrapper */}
      <div
        className="min-h-screen w-full overflow-x-hidden"
        style={{
          background:
            'linear-gradient(160deg, hsl(260 20% 3%), hsl(265 25% 6%), hsl(268 40% 10%), hsl(270 60% 16%))',
        }}
      >
        {/* Background orbs */}
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div
            className="absolute rounded-full"
            style={{
              width: 600,
              height: 600,
              top: -200,
              left: '50%',
              transform: 'translateX(-50%)',
              background:
                'radial-gradient(circle, hsl(270 80% 55% / 0.10), transparent 70%)',
              filter: 'blur(60px)',
            }}
          />
          <div
            className="absolute rounded-full"
            style={{
              width: 400,
              height: 400,
              bottom: 100,
              right: -100,
              background:
                'radial-gradient(circle, hsl(285 75% 60% / 0.08), transparent 70%)',
              filter: 'blur(50px)',
            }}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-5xl px-4 md:px-6 py-16 md:py-24">
          {/* Hero */}
          <div className="text-center mb-16 md:mb-20">
            {/* Trophy badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, type: 'spring', bounce: 0.4 }}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 mb-6"
              style={{
                background: 'hsl(270 80% 55% / 0.18)',
                border: '1px solid hsl(270 80% 60% / 0.45)',
                boxShadow: '0 0 20px hsl(270 80% 55% / 0.25)',
              }}
            >
              <Sparkles className="h-4 w-4 text-purple-300" />
              <span className="text-sm font-bold text-purple-200 uppercase tracking-widest">
                Job Starter Kit
              </span>
              <Sparkles className="h-4 w-4 text-purple-300" />
            </motion.div>

            <motion.h1
              variants={fadeUp}
              custom={0}
              initial="hidden"
              animate="show"
              className="text-3xl md:text-5xl font-extrabold text-white leading-tight tracking-tight mb-4 text-balance"
              style={{ textShadow: '0 0 40px hsl(270 80% 60% / 0.3)' }}
            >
              Your Work.{' '}
              <span
                style={{
                  background:
                    'linear-gradient(90deg, hsl(270 80% 70%), hsl(285 85% 80%))',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Your Tools.
              </span>{' '}
              Your Next Step.
            </motion.h1>

            <motion.p
              variants={fadeUp}
              custom={1}
              initial="hidden"
              animate="show"
              className="text-base md:text-lg text-white/60 max-w-xl mx-auto text-pretty"
            >
              Choose the device that helps you work better with 360JobAI.
            </motion.p>
          </div>

          {/* Device category cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            <DeviceCategoryCard
              icon={<Laptop className="h-7 w-7 text-purple-300" />}
              image="https://miaoda-site-img.s3cdn.medo.dev/images/KLing_23ac2035-039c-4030-bf36-d24edf85fa03.jpg"
              title="Laptop"
              description="Upgrade your work setup with flexible EMI options. Power your freelance career with the right machine."
              href="/starter-kit/devices/laptop"
              delay={2}
            />
            <DeviceCategoryCard
              icon={<Smartphone className="h-7 w-7 text-purple-300" />}
              image="https://miaoda-site-img.s3cdn.medo.dev/images/KLing_8434b1aa-41f7-4fcf-939c-322f6b34865c.jpg"
              title="Smartphone"
              description="Stay connected and work from anywhere. Access jobs, bids and messages on the go."
              href="/starter-kit/devices/smartphone"
              delay={3}
            />
          </div>

          {/* Compliance note */}
          <motion.div
            variants={fadeUp}
            custom={4}
            initial="hidden"
            animate="show"
            className="flex items-start gap-2.5 mx-auto max-w-2xl rounded-2xl px-5 py-4"
            style={{
              background: 'hsl(0 0% 100% / 0.03)',
              border: '1px solid hsl(270 60% 35% / 0.2)',
            }}
          >
            <Shield className="h-4 w-4 text-purple-400/70 shrink-0 mt-0.5" />
            <p className="text-xs text-white/40 text-pretty">
              Financing/EMI options are subject to KYC, eligibility and financing partner approval.
              Device availability and pricing are subject to change without prior notice.
            </p>
          </motion.div>
        </div>
      </div>
    </MainLayout>
  );
}

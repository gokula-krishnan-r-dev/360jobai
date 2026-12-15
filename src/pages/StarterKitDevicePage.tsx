import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronRight, Shield, ArrowLeft, IndianRupee, Zap, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layouts/MainLayout';
import PageMeta from '@/components/common/PageMeta';
import { supabase } from '@/db/supabase';
import { useAuth } from '@/contexts/AuthContext';

const REQUIRED = 10;

type DeviceType = 'laptop' | 'smartphone';

// ── Static device data (production: fetch from Supabase) ─────────────────────
const LAPTOP_PRODUCTS = [
  {
    id: 'l1',
    name: 'ProBook Slim 15',
    tagline: 'Engineered for productivity',
    image: 'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_789a6db4-c584-4c10-ac39-10a4ea511a2b.jpg',
    price: 35999,
    emi: '₹2,999/mo',
    emiNote: 'Starting from 12-month plan',
    specs: ['Intel Core i5 13th Gen', '8 GB RAM', '512 GB SSD', 'Full HD IPS Display'],
    badge: 'Best Seller',
    badgeColor: 'hsl(270 80% 60%)',
  },
  {
    id: 'l2',
    name: 'UltraBook Pro 14',
    tagline: 'Power meets portability',
    image: 'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_23ac2035-039c-4030-bf36-d24edf85fa03.jpg',
    price: 52999,
    emi: '₹4,416/mo',
    emiNote: 'Starting from 12-month plan',
    specs: ['AMD Ryzen 7 7735U', '16 GB RAM', '1 TB NVMe SSD', '2.8K OLED Display'],
    badge: 'Premium Pick',
    badgeColor: 'hsl(40 90% 55%)',
  },
  {
    id: 'l3',
    name: 'WorkStation G7',
    tagline: 'Built for demanding workflows',
    image: 'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_aecc04d0-dfc7-46b2-8776-8fc06f892fb2.jpg',
    price: 79999,
    emi: '₹6,666/mo',
    emiNote: 'Starting from 12-month plan',
    specs: ['Intel Core i7 13th Gen', '32 GB RAM', '2 TB SSD + 1 TB HDD', 'NVIDIA RTX 3050 Ti'],
    badge: 'High Performance',
    badgeColor: 'hsl(195 80% 55%)',
  },
];

const SMARTPHONE_PRODUCTS = [
  {
    id: 's1',
    name: 'FlexWork Pro 5G',
    tagline: 'Stay connected, work anywhere',
    image: 'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_6b12fb56-a5fb-4878-aa8c-f406d5a6f0c3.jpg',
    price: 18999,
    emi: '₹1,583/mo',
    emiNote: 'Starting from 12-month plan',
    specs: ['Snapdragon 7s Gen 2', '8 GB RAM', '128 GB Storage', '5000 mAh Battery'],
    badge: 'Best Value',
    badgeColor: 'hsl(270 80% 60%)',
  },
  {
    id: 's2',
    name: 'Nexus Ultra 5G',
    tagline: 'Flagship performance redefined',
    image: 'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_8434b1aa-41f7-4fcf-939c-322f6b34865c.jpg',
    price: 34999,
    emi: '₹2,916/mo',
    emiNote: 'Starting from 12-month plan',
    specs: ['Dimensity 9200+', '12 GB RAM', '256 GB UFS 3.1', '50 MP Pro Camera'],
    badge: 'Top Rated',
    badgeColor: 'hsl(40 90% 55%)',
  },
  {
    id: 's3',
    name: 'Swift Connect Max',
    tagline: 'Compact powerhouse for professionals',
    image: 'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_8aff964c-6544-42a9-9588-d1463c19b9f2.jpg',
    price: 24999,
    emi: '₹2,083/mo',
    emiNote: 'Starting from 12-month plan',
    specs: ['Snapdragon 8 Gen 1', '8 GB RAM', '256 GB Storage', '4800 mAh + 67W Fast Charge'],
    badge: 'Fast Charging',
    badgeColor: 'hsl(195 80% 55%)',
  },
];

function formatINR(n: number) {
  return '₹' + n.toLocaleString('en-IN');
}

// ── Device card ───────────────────────────────────────────────────────────────
function DeviceCard({
  product,
  index,
}: {
  product: (typeof LAPTOP_PRODUCTS)[0];
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut', delay: index * 0.1 + 0.3 }}
      whileHover={{ y: -6, scale: 1.015 }}
      style={{
        background:
          'linear-gradient(160deg, hsl(260 22% 8%), hsl(265 28% 12%), hsl(268 45% 16%))',
        border: '1px solid hsl(270 50% 30% / 0.40)',
        boxShadow:
          '0 0 0 1px hsl(270 50%30%/0.08), 0 8px 32px hsl(0 0% 0%/0.50)',
        borderRadius: 24,
        overflow: 'hidden',
      }}
      className="group relative flex flex-col"
    >
      {/* Hover glow */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-3xl"
        style={{
          background:
            'radial-gradient(ellipse at top, hsl(270 80% 50% / 0.13), transparent 60%)',
        }}
      />

      {/* Badge */}
      {product.badge && (
        <div
          className="absolute top-4 left-4 z-20 flex items-center gap-1.5 rounded-full px-3 py-1"
          style={{
            background: `${product.badgeColor}22`,
            border: `1px solid ${product.badgeColor}55`,
            boxShadow: `0 0 10px ${product.badgeColor}30`,
          }}
        >
          <Zap className="h-3 w-3" style={{ color: product.badgeColor }} />
          <span className="text-[10px] font-bold tracking-wide" style={{ color: product.badgeColor }}>
            {product.badge}
          </span>
        </div>
      )}

      {/* Product image */}
      <div
        className="relative w-full overflow-hidden"
        style={{
          aspectRatio: '4/3',
          background:
            'linear-gradient(180deg, hsl(265 40% 14%), hsl(265 30% 8%))',
        }}
      >
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />
        {/* Bottom gradient overlay on image */}
        <div
          className="absolute bottom-0 left-0 right-0 h-20 pointer-events-none"
          style={{
            background:
              'linear-gradient(to top, hsl(265 28% 12%), transparent)',
          }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col gap-4 p-6">
        {/* Name + price */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-bold text-white leading-tight truncate">{product.name}</h3>
            <p className="text-xs text-white/50 mt-0.5">{product.tagline}</p>
          </div>
          <div className="shrink-0 text-right">
            <div className="text-sm font-extrabold text-white tabular-nums">
              {formatINR(product.price)}
            </div>
            <div className="text-[10px] text-purple-300 font-semibold">{product.emi}</div>
          </div>
        </div>

        {/* EMI note */}
        <div
          className="flex items-center gap-1.5 rounded-xl px-3 py-2"
          style={{
            background: 'hsl(270 80% 55% / 0.1)',
            border: '1px solid hsl(270 80% 60% / 0.25)',
          }}
        >
          <IndianRupee className="h-3.5 w-3.5 text-purple-400 shrink-0" />
          <span className="text-[11px] text-purple-300 font-semibold">{product.emi}</span>
          <span className="text-[11px] text-white/40">· {product.emiNote}</span>
        </div>

        {/* Specs */}
        <ul className="flex flex-col gap-1.5">
          {product.specs.map(s => (
            <li key={s} className="flex items-start gap-2 text-xs text-white/60">
              <CheckCircle2 className="h-3.5 w-3.5 text-purple-400/70 shrink-0 mt-0.5" />
              {s}
            </li>
          ))}
        </ul>

        {/* CTA */}
        <Link to="#">
          <Button
            className="w-full gap-2 font-bold h-11 rounded-xl text-sm transition-all duration-300 group-hover:shadow-lg"
            style={{
              background:
                'linear-gradient(135deg, hsl(270 80% 55%), hsl(285 85% 65%))',
              border: '1px solid hsl(270 80% 70% / 0.35)',
              boxShadow: '0 4px 16px hsl(270 80% 55% / 0.3)',
            }}
          >
            Learn More
            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Button>
        </Link>
      </div>
    </motion.div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function StarterKitDevicePage() {
  const { type } = useParams<{ type: string }>();
  const deviceType: DeviceType = type === 'smartphone' ? 'smartphone' : 'laptop';
  const { user } = useAuth();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    (async () => {
      const { data, error } = await supabase.rpc('get_my_verified_jobs_count');
      if (error || typeof data !== 'number' || data < REQUIRED) {
        navigate('/bidding?kit=locked');
        return;
      }
      setChecking(false);
    })();
  }, [user, navigate]);

  const products = deviceType === 'laptop' ? LAPTOP_PRODUCTS : SMARTPHONE_PRODUCTS;
  const title = deviceType === 'laptop' ? 'Laptops' : 'Smartphones';
  const titleEmoji = deviceType === 'laptop' ? '💻' : '📱';

  if (checking) {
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
        title={`${title} — Job Starter Kit | 360JobAI`}
        description={`Browse premium ${title.toLowerCase()} with flexible EMI options. Exclusive to 360JobAI Job Starter Kit members.`}
      />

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
              width: 500,
              height: 500,
              top: -150,
              left: '30%',
              background:
                'radial-gradient(circle, hsl(270 80% 55% / 0.09), transparent 70%)',
              filter: 'blur(60px)',
            }}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-4 md:px-6 py-12 md:py-20">
          {/* Back link */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-10"
          >
            <Link
              to="/starter-kit/unlock"
              className="inline-flex items-center gap-2 text-sm text-white/50 hover:text-white/80 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Starter Kit
            </Link>
          </motion.div>

          {/* Header */}
          <div className="mb-12">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 mb-5"
              style={{
                background: 'hsl(270 80% 55% / 0.18)',
                border: '1px solid hsl(270 80% 60% / 0.45)',
                boxShadow: '0 0 20px hsl(270 80% 55% / 0.2)',
              }}
            >
              <span className="text-sm font-bold text-purple-200 uppercase tracking-widest">
                {titleEmoji} Job Starter Kit
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="text-2xl md:text-4xl font-extrabold text-white leading-tight tracking-tight mb-3 text-balance"
            >
              Premium{' '}
              <span
                style={{
                  background:
                    'linear-gradient(90deg, hsl(270 80% 70%), hsl(285 85% 80%))',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                {title}
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.14 }}
              className="text-sm md:text-base text-white/55 max-w-xl"
            >
              Exclusive Laptop & Smartphone EMI options for 360JobAI Job Starter Kit members. Subject to eligibility and financing partner approval.
            </motion.p>
          </div>

          {/* Product grid */}
          {products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4 text-white/40">
              <div className="text-4xl">🔍</div>
              <p className="text-base font-semibold">No devices available at the moment. Check back later.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {products.map((p, i) => (
                <DeviceCard key={p.id} product={p} index={i} />
              ))}
            </div>
          )}

          {/* Compliance note */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="flex items-start gap-2.5 mx-auto max-w-2xl rounded-2xl px-5 py-4"
            style={{
              background: 'hsl(0 0% 100% / 0.03)',
              border: '1px solid hsl(270 60% 35% / 0.2)',
            }}
          >
            <Shield className="h-4 w-4 text-purple-400/70 shrink-0 mt-0.5" />
            <p className="text-xs text-white/40 text-pretty">
              Financing/EMI options are subject to KYC, eligibility and financing partner approval.
              All prices are indicative and subject to change. 360JobAI does not guarantee EMI approval,
              device availability or financing terms.
            </p>
          </motion.div>
        </div>
      </div>
    </MainLayout>
  );
}

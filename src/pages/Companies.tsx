import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { supabase } from '@/db/supabase';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Building2, MapPin, Search, Star, Users, Briefcase } from 'lucide-react';
import PageMeta from '@/components/common/PageMeta';

interface CompanyProfile {
  id: string;
  slug: string;
  logo_url: string | null;
  banner_url: string | null;
  tagline: string | null;
  industry: string | null;
  location: string | null;
  employee_count: number | null;
  avg_rating: number | null;
  review_count: number;
  open_roles?: number;
  profiles: { company_name: string | null } | null;
}

const BASE_DUMMY_COMPANIES: CompanyProfile[] = [
  { id: 'dummy-1', slug: 'google', logo_url: 'https://logo.clearbit.com/google.com', banner_url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=80', tagline: "Organizing the world's information.", industry: 'Technology', location: 'Mountain View, USA', employee_count: 156000, avg_rating: 4.8, review_count: 1245, open_roles: 24, profiles: { company_name: 'Google' } },
  { id: 'dummy-2', slug: 'flipkart', logo_url: 'https://logo.clearbit.com/flipkart.com', banner_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&q=80', tagline: "India's biggest online store.", industry: 'E-commerce', location: 'Bengaluru, India', employee_count: 30000, avg_rating: 4.3, review_count: 856, open_roles: 12, profiles: { company_name: 'Flipkart' } },
  { id: 'dummy-3', slug: 'tcs', logo_url: 'https://logo.clearbit.com/tcs.com', banner_url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80', tagline: 'Building on belief.', industry: 'IT Services', location: 'Mumbai, India', employee_count: 600000, avg_rating: 4.1, review_count: 3420, open_roles: 87, profiles: { company_name: 'Tata Consultancy Services' } },
  { id: 'dummy-4', slug: 'zomato', logo_url: 'https://logo.clearbit.com/zomato.com', banner_url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80', tagline: 'Never have a bad meal.', industry: 'Food Tech', location: 'Gurugram, India', employee_count: 5000, avg_rating: 4.4, review_count: 412, open_roles: 9, profiles: { company_name: 'Zomato' } },
  { id: 'dummy-5', slug: 'microsoft', logo_url: 'https://logo.clearbit.com/microsoft.com', banner_url: 'https://images.unsplash.com/photo-1496247749665-49cf5b1022e9?w=800&q=80', tagline: 'Empowering others.', industry: 'Technology', location: 'Redmond, USA', employee_count: 221000, avg_rating: 4.7, review_count: 2150, open_roles: 36, profiles: { company_name: 'Microsoft' } },
  { id: 'dummy-6', slug: 'amazon', logo_url: 'https://logo.clearbit.com/amazon.com', banner_url: 'https://images.unsplash.com/photo-1512428559087-560fa5ceab42?w=800&q=80', tagline: "Earth's most customer-centric company.", industry: 'E-commerce', location: 'Seattle, USA', employee_count: 1541000, avg_rating: 4.2, review_count: 3100, open_roles: 51, profiles: { company_name: 'Amazon' } },
  { id: 'dummy-7', slug: 'infosys', logo_url: 'https://logo.clearbit.com/infosys.com', banner_url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80', tagline: 'Navigate your next.', industry: 'IT Services', location: 'Bengaluru, India', employee_count: 314000, avg_rating: 4.0, review_count: 1890, open_roles: 63, profiles: { company_name: 'Infosys' } },
  { id: 'dummy-8', slug: 'swiggy', logo_url: 'https://logo.clearbit.com/swiggy.com', banner_url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80', tagline: 'Delivering happiness.', industry: 'Food Tech', location: 'Bengaluru, India', employee_count: 4500, avg_rating: 4.2, review_count: 320, open_roles: 7, profiles: { company_name: 'Swiggy' } },
  { id: 'dummy-9', slug: 'stripe', logo_url: 'https://logo.clearbit.com/stripe.com', banner_url: 'https://images.unsplash.com/photo-1556761175-5973dc0f32b7?w=800&q=80', tagline: 'Financial infrastructure for the internet.', industry: 'FinTech', location: 'San Francisco, USA', employee_count: 7000, avg_rating: 4.9, review_count: 512, open_roles: 18, profiles: { company_name: 'Stripe' } },
  { id: 'dummy-10', slug: 'paytm', logo_url: 'https://logo.clearbit.com/paytm.com', banner_url: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&q=80', tagline: "India's Most Popular Wallet.", industry: 'FinTech', location: 'Noida, India', employee_count: 10000, avg_rating: 4.1, review_count: 850, open_roles: 14, profiles: { company_name: 'Paytm' } },
  { id: 'dummy-11', slug: 'netflix', logo_url: 'https://logo.clearbit.com/netflix.com', banner_url: 'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?w=800&q=80', tagline: "See what's next.", industry: 'Entertainment', location: 'Los Gatos, USA', employee_count: 11300, avg_rating: 4.6, review_count: 940, open_roles: 5, profiles: { company_name: 'Netflix' } },
  { id: 'dummy-12', slug: 'cred', logo_url: 'https://logo.clearbit.com/cred.club', banner_url: 'https://images.unsplash.com/photo-1563986768494-4dee2763ff0f?w=800&q=80', tagline: 'Reward your credit score.', industry: 'FinTech', location: 'Bengaluru, India', employee_count: 800, avg_rating: 4.5, review_count: 230, open_roles: 3, profiles: { company_name: 'CRED' } },
];

const DUMMY_COMPANIES: CompanyProfile[] = [
  ...BASE_DUMMY_COMPANIES,
  ...BASE_DUMMY_COMPANIES.map(c => ({ ...c, id: c.id + '-2', slug: c.slug + '-2' })),
  ...BASE_DUMMY_COMPANIES.map(c => ({ ...c, id: c.id + '-3', slug: c.slug + '-3' })),
];

const INDUSTRY_COLORS: Record<string, string> = {
  Technology: 'hsl(270 80% 60%)',
  'IT Services': 'hsl(200 80% 55%)',
  'E-commerce': 'hsl(40 90% 55%)',
  'Food Tech': 'hsl(15 90% 55%)',
  FinTech: 'hsl(150 70% 45%)',
  Entertainment: 'hsl(320 75% 55%)',
};

function formatCount(n: number) {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(0) + 'K';
  return n.toString();
}

function CompanyCard({ c, index }: { c: CompanyProfile; index: number }) {
  const name = c.profiles?.company_name ?? 'Company';
  const initial = name.charAt(0).toUpperCase();
  const accentColor = INDUSTRY_COLORS[c.industry ?? ''] ?? 'hsl(270 80% 60%)';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut', delay: Math.min(index * 0.04, 0.4) }}
    >
      <Link to={`/companies/${c.slug}`} className="group block">
        <div
          className="relative rounded-2xl overflow-hidden transition-all duration-300 group-hover:-translate-y-1"
          style={{
            background: 'linear-gradient(160deg, hsl(260 22% 7%), hsl(265 28% 11%))',
            border: '1px solid hsl(270 50% 25% / 0.40)',
            boxShadow: '0 4px 24px hsl(0 0% 0% / 0.45)',
          }}
        >
          {/* Hover glow */}
          <div
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-400 pointer-events-none rounded-2xl"
            style={{ background: 'radial-gradient(ellipse at top, hsl(270 80% 50% / 0.10), transparent 60%)' }}
          />

          {/* Banner */}
          <div className="relative h-20 w-full overflow-hidden" style={{ background: `linear-gradient(135deg, ${accentColor}22, hsl(265 30% 8%))` }}>
            {c.banner_url && (
              <img src={c.banner_url} alt="" className="w-full h-full object-cover opacity-60" loading="lazy" />
            )}
            <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, hsl(265 28% 10%), transparent 60%)' }} />
            {c.industry && (
              <div
                className="absolute top-3 right-3 rounded-full px-2.5 py-0.5"
                style={{ background: `${accentColor}22`, border: `1px solid ${accentColor}55` }}
              >
                <span className="text-[10px] font-bold" style={{ color: accentColor }}>{c.industry}</span>
              </div>
            )}
          </div>

          {/* Logo */}
          <div className="absolute top-10 left-4 z-10">
            <div
              className="h-14 w-14 rounded-2xl flex items-center justify-center overflow-hidden font-extrabold text-xl text-white shadow-xl"
              style={{
                background: c.logo_url ? 'hsl(265 25% 8%)' : `linear-gradient(135deg, ${accentColor}, ${accentColor}bb)`,
                border: '2.5px solid hsl(265 28% 10%)',
                boxShadow: `0 4px 16px hsl(0 0% 0% / 0.5), 0 0 0 1px ${accentColor}33`,
              }}
            >
              {c.logo_url
                ? <img src={c.logo_url} alt={name} className="w-full h-full object-contain p-1" loading="lazy" />
                : initial}
            </div>
          </div>

          {/* Content */}
          <div className="pt-10 px-4 pb-4 flex flex-col gap-2.5">
            <div className="flex items-start justify-between gap-2 min-w-0">
              <div className="min-w-0">
                <h3 className="font-bold text-sm text-white group-hover:text-purple-300 transition-colors truncate">{name}</h3>
                {c.tagline && <p className="text-[11px] text-white/45 line-clamp-1 mt-0.5">{c.tagline}</p>}
              </div>
              {c.avg_rating != null && c.review_count > 0 && (
                <div className="flex items-center gap-1 shrink-0">
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  <span className="text-xs font-bold text-yellow-400">{c.avg_rating.toFixed(1)}</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-white/40">
              {c.location && (
                <span className="flex items-center gap-1"><MapPin className="h-3 w-3 shrink-0" />{c.location}</span>
              )}
              {c.employee_count && (
                <span className="flex items-center gap-1"><Users className="h-3 w-3 shrink-0" />{formatCount(c.employee_count)}+</span>
              )}
            </div>

            {(c.open_roles ?? 0) > 0 && (
              <div
                className="self-start inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 mt-0.5"
                style={{ background: 'hsl(270 80% 55% / 0.12)', border: '1px solid hsl(270 80% 60% / 0.28)' }}
              >
                <Briefcase className="h-3 w-3 text-purple-400" />
                <span className="text-[10px] font-bold text-purple-300">{c.open_roles} Open Role{(c.open_roles ?? 0) !== 1 ? 's' : ''}</span>
              </div>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function Companies() {
  const [companies, setCompanies] = useState<CompanyProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [industryFilter, setIndustryFilter] = useState('all');

  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const { data } = await supabase
          .from('company_profiles')
          .select('id, slug, logo_url, banner_url, tagline, industry, location, employee_count, profiles!employer_id(company_name), company_reviews(rating)')
          .order('created_at', { ascending: false });
        if (!ignore && data) {
          const enriched = (data as unknown as Array<CompanyProfile & { company_reviews: { rating: number }[] }>).map(c => {
            const reviews = c.company_reviews ?? [];
            const avg_rating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : null;
            return { ...c, avg_rating, review_count: reviews.length };
          });
          setCompanies(enriched.length > 0 ? enriched : DUMMY_COMPANIES);
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => { ignore = true; };
  }, []);

  const industries = ['all', ...Array.from(new Set(companies.map(c => c.industry).filter(Boolean) as string[]))];

  const filtered = companies.filter(c => {
    const name = c.profiles?.company_name ?? '';
    const matchSearch = !search ||
      name.toLowerCase().includes(search.toLowerCase()) ||
      (c.industry ?? '').toLowerCase().includes(search.toLowerCase()) ||
      (c.location ?? '').toLowerCase().includes(search.toLowerCase());
    const matchIndustry = industryFilter === 'all' || c.industry === industryFilter;
    return matchSearch && matchIndustry;
  });

  return (
    <div
      className="min-h-screen w-full overflow-x-hidden"
      style={{ background: 'linear-gradient(175deg, hsl(255 30% 4%) 0%, hsl(265 35% 7%) 50%, hsl(268 45% 10%) 100%)' }}
    >
      <PageMeta
        title="Companies | 360JobAI — Top Employers in India"
        description="Browse top companies hiring on 360JobAI. Explore company profiles, ratings, locations, and open roles."
        keywords="companies hiring India, top employers, company profiles, IT companies India"
      />

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute rounded-full" style={{ width: 700, height: 700, top: -200, left: '50%', transform: 'translateX(-50%)', background: 'radial-gradient(circle, hsl(270 80% 55% / 0.09), transparent 65%)', filter: 'blur(80px)' }} />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 md:px-6 py-8 md:py-12 flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}>
            <div
              className="inline-flex items-center gap-2 rounded-full px-3 py-1.5"
              style={{ background: 'hsl(270 80% 55% / 0.15)', border: '1px solid hsl(270 80% 60% / 0.40)' }}
            >
              <Building2 className="h-3.5 w-3.5 text-purple-300" />
              <span className="text-xs font-extrabold text-purple-200 uppercase tracking-widest">5,000+ Companies Listed</span>
            </div>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.06 }}
            className="text-2xl md:text-3xl font-extrabold text-white leading-tight text-balance"
          >
            Browse Top Companies
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }}
            className="text-sm text-white/50 text-pretty max-w-md"
          >
            Discover culture, reviews, and open roles at the world's best employers.
          </motion.p>
        </div>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.14 }} className="relative max-w-lg">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/35" />
          <Input
            placeholder="Search companies, industries, locations..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-10 h-11 rounded-xl text-white placeholder:text-white/35"
            style={{ background: 'hsl(0 0% 100% / 0.05)', border: '1px solid hsl(270 50% 30% / 0.40)' }}
          />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.18 }} className="flex gap-2 flex-wrap">
          {industries.slice(0, 10).map(ind => {
            const active = industryFilter === ind;
            const color = INDUSTRY_COLORS[ind] ?? 'hsl(270 80% 60%)';
            return (
              <button
                key={ind}
                onClick={() => setIndustryFilter(ind)}
                className="rounded-full px-3 py-1 text-xs font-semibold transition-all duration-200"
                style={active ? {
                  background: `${color}22`,
                  border: `1px solid ${color}66`,
                  color,
                  boxShadow: `0 0 10px ${color}30`,
                } : {
                  background: 'hsl(0 0% 100% / 0.05)',
                  border: '1px solid hsl(270 50% 25% / 0.40)',
                  color: 'hsl(0 0% 100% / 0.50)',
                }}
              >
                {ind === 'all' ? 'All Industries' : ind}
              </button>
            );
          })}
        </motion.div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="rounded-2xl overflow-hidden" style={{ background: 'hsl(265 25% 9%)', border: '1px solid hsl(270 50% 25% / 0.35)', height: 220 }}>
                <Skeleton className="h-full bg-white/5" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3 text-white/30">
            <Building2 className="h-12 w-12" />
            <p className="font-semibold text-white/50">No companies found</p>
            <p className="text-sm">Try adjusting your search or filter</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((c, i) => (
              <CompanyCard key={c.id} c={c} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

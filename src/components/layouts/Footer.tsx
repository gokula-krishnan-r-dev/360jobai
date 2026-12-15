import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Mail, Linkedin, Twitter, Facebook, Instagram, ArrowRight, Download,
  Zap, Smartphone, Globe, Shield,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const BRAND_LOGO_URL = '/logo192.png';

const SOCIAL_LINKS = [
  { href: 'mailto:info@360jobai.com',                                                    icon: <Mail className="h-4 w-4" />,       label: 'Email' },
  { href: 'https://www.facebook.com/360jobai/',                                          icon: <Facebook className="h-4 w-4" />,    label: 'Facebook' },
  { href: 'https://www.instagram.com/360jobai?igsh=bHd5ODBlazlyeGg2&utm_source=qr',     icon: <Instagram className="h-4 w-4" />,   label: 'Instagram' },
  { href: 'https://www.linkedin.com/in/threesixty-app-ab5949417/',                      icon: <Linkedin className="h-4 w-4" />,    label: 'LinkedIn' },
  { href: 'https://x.com/threesixtyjobai?s=11',                                         icon: <Twitter className="h-4 w-4" />,     label: 'X (Twitter)' },
];

const FOOTER_COLS = [
  {
    heading: 'For Job Seekers',
    links: [
      { label: 'Browse Jobs',       href: '/jobs' },
      { label: 'Create Profile',    href: '/register' },
      { label: 'Resume Builder',    href: '/resume' },
      { label: 'AI Career Coach',   href: '/chatbot' },
      { label: 'Job Alerts',        href: '/alerts' },
      { label: 'Job Starter Kit',   href: '/starter-kit' },
    ],
  },
  {
    heading: 'For Employers',
    links: [
      { label: 'Post a Job',           href: '/register' },
      { label: 'Employer Dashboard',   href: '/employer/dashboard' },
      { label: 'Hiring Pipeline',      href: '/employer/hiring' },
      { label: 'Why 360JobAI',         href: '/about' },
      { label: 'Contact Us',           href: '/contact' },
    ],
  },
  {
    heading: 'Explore',
    links: [
      { label: 'Freelance Bidding',    href: '/bidding' },
      { label: 'Live Marketplace',     href: '/live-marketplace' },
      { label: 'RentMySkill',          href: '/rent-my-skill' },
      { label: 'Pricing',              href: '/pricing' },
      { label: 'Leaderboard',          href: '/leaderboard' },
      { label: 'Blog',                 href: '/blog' },
    ],
  },
  {
    heading: 'Company & Legal',
    links: [
      { label: 'About Us',             href: '/about' },
      { label: 'News',                 href: '/news' },
      { label: 'Terms & Conditions',   href: '/terms' },
      { label: 'Privacy Policy',       href: '/privacy' },
      { label: 'Refund Policy',        href: '/refund' },
    ],
  },
];

const TRUST_BADGES = [
  { icon: <Zap className="h-4 w-4 text-primary" />,   label: 'AI-Powered Matching' },
  { icon: <Globe className="h-4 w-4 text-primary" />,  label: 'Global Opportunities' },
  { icon: <Shield className="h-4 w-4 text-primary" />, label: 'Secure & Private' },
  { icon: <Smartphone className="h-4 w-4 text-primary" />, label: 'Mobile App Available' },
];

export default function Footer() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  return (
    <footer className="w-full flex flex-col items-center bg-black overflow-hidden">

      {/* ── Premium CTA Banner (Home Only) ── */}
      {isHome && (
        <div className="w-full relative px-4 md:px-8 py-16 md:py-28 overflow-hidden flex flex-col items-center border-t border-white/5">
          {/* Background glows */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-primary/15 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] h-[320px] bg-primary/35 rounded-full blur-[80px] pointer-events-none" />

          <div className="relative z-10 mx-auto max-w-4xl flex flex-col items-center text-center gap-8">
            <Link to="/" className="inline-flex items-center justify-center relative group">
              <div className="absolute inset-0 bg-white/10 blur-2xl rounded-full scale-110 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <img
                src={BRAND_LOGO_URL}
                alt="360JOBAi"
                width="320"
                height="114"
                className="h-28 md:h-40 w-auto object-contain drop-shadow-[0_0_30px_rgba(255,255,255,0.2)]"
              />
            </Link>

            <p className="text-white/80 text-lg md:text-xl font-light max-w-2xl text-balance">
              AI-powered job matching — seamlessly connecting talented professionals with forward-thinking employers.
            </p>

            {/* Trust badges */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              {TRUST_BADGES.map(b => (
                <span key={b.label}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium text-white/70"
                  style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.25)' }}>
                  {b.icon}
                  {b.label}
                </span>
              ))}
            </div>

            <div className="flex flex-col md:flex-row items-center justify-center gap-4">
              <Button asChild size="lg"
                className="rounded-md px-8 h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-[0_0_24px_rgba(124,58,237,0.45)] hover:shadow-[0_0_36px_rgba(124,58,237,0.65)] transition-all">
                <Link to="/register">
                  Get Started Free <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="ghost"
                className="rounded-md px-8 h-12 border border-white/30 bg-white/5 hover:bg-white/10 text-white font-medium backdrop-blur-sm transition-all hover:border-white/50">
                <Link to="/jobs">Browse Jobs</Link>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── Main Footer ── */}
      <div className="w-full relative" style={{ background: '#050508' }}>
        {/* Purple gradient accent line at top */}
        <div className="h-px w-full" style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(124,58,237,0.6) 30%, rgba(167,139,250,0.8) 50%, rgba(124,58,237,0.6) 70%, transparent 100%)' }} />

        {/* Main grid */}
        <div className="mx-auto max-w-7xl px-4 md:px-8 py-12 md:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-6 lg:gap-10">

            {/* ── Brand column ── */}
            <div className="md:col-span-3 flex flex-col gap-5">
              <Link to="/" className="inline-flex items-center shrink-0">
                <img src={BRAND_LOGO_URL} alt="360JOBAi" width="140" height="50" loading="lazy" decoding="async"
                  className="h-12 w-auto object-contain" />
              </Link>

              <p className="text-sm leading-relaxed text-pretty" style={{ color: 'rgba(255,255,255,0.5)' }}>
                Elevating careers with AI. Intelligent job matching for professionals and organizations worldwide.
              </p>

              {/* Social links with labels */}
              <div className="flex flex-col gap-2 pt-1">
                <p className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: 'rgba(167,139,250,0.5)' }}>Follow Us</p>
                <div className="flex items-center gap-2 flex-wrap">
                  {SOCIAL_LINKS.map(({ href, icon, label }) => (
                    <a
                      key={label}
                      href={href}
                      aria-label={label}
                      title={label}
                      target={href.startsWith('mailto') ? undefined : '_blank'}
                      rel={href.startsWith('mailto') ? undefined : 'noopener noreferrer'}
                      className="group flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200"
                      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.55)' }}
                      onMouseEnter={e => {
                        (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(124,58,237,0.15)';
                        (e.currentTarget as HTMLAnchorElement).style.borderColor = 'rgba(124,58,237,0.4)';
                        (e.currentTarget as HTMLAnchorElement).style.color = '#c4b5fd';
                      }}
                      onMouseLeave={e => {
                        (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(255,255,255,0.04)';
                        (e.currentTarget as HTMLAnchorElement).style.borderColor = 'rgba(255,255,255,0.08)';
                        (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.55)';
                      }}
                    >
                      {icon}
                      <span>{label}</span>
                    </a>
                  ))}
                </div>
              </div>

              {/* Contact */}
              <a href="mailto:info@360jobai.com"
                className="inline-flex items-center gap-2 text-xs transition-colors"
                style={{ color: 'rgba(255,255,255,0.35)' }}
                onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.color = '#c4b5fd'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.35)'; }}
              >
                <Mail className="h-3.5 w-3.5 shrink-0" />
                info@360jobai.com
              </a>
            </div>

            {/* ── 4 link columns ── */}
            <div className="md:col-span-9 grid grid-cols-2 md:grid-cols-4 gap-8">
              {FOOTER_COLS.map(col => (
                <div key={col.heading}>
                  <h4 className="text-[11px] font-semibold uppercase tracking-widest mb-4"
                    style={{ color: 'rgba(167,139,250,0.7)' }}>
                    {col.heading}
                  </h4>
                  <ul className="space-y-2.5">
                    {col.links.map(link => (
                      <li key={link.href}>
                        <Link
                          to={link.href}
                          className="text-sm transition-colors leading-snug"
                          style={{ color: 'rgba(255,255,255,0.45)' }}
                          onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.color = '#c4b5fd'; }}
                          onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.45)'; }}
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

          </div>
        </div>

        {/* ── Get the App strip ── */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
          <div className="mx-auto max-w-7xl px-4 md:px-8 py-5 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: 'rgba(124,58,237,0.18)', border: '1px solid rgba(124,58,237,0.3)' }}>
                <Smartphone className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Get the 360JobAI App</p>
                <p className="text-xs" style={{ color: 'rgba(255,255,255,0.45)' }}>
                  Android APK &amp; iOS — or install as a PWA from your browser
                </p>
              </div>
            </div>
            <Link to="/app-library">
              <Button size="sm"
                className="rounded-md px-5 h-9 text-sm font-semibold gap-2 text-primary-foreground shrink-0 shadow-[0_0_16px_rgba(124,58,237,0.35)] hover:shadow-[0_0_24px_rgba(124,58,237,0.55)] transition-shadow"
                style={{ background: 'linear-gradient(135deg,#7c3aed,#9333ea)' }}>
                <Download className="h-3.5 w-3.5" />
                Download App
              </Button>
            </Link>
          </div>
        </div>

        {/* ── Bottom bar ── */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="mx-auto max-w-7xl px-4 md:px-8 py-5 flex flex-col md:flex-row items-center justify-between gap-3">
            <p className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>
              © {new Date().getFullYear()} 360JobAI. All rights reserved.
            </p>

            {/* Quick legal links */}
            <div className="flex items-center gap-5 flex-wrap justify-center">
              {[
                { label: 'Privacy',  href: '/privacy' },
                { label: 'Terms',    href: '/terms' },
                { label: 'Refund',   href: '/refund' },
              ].map(item => (
                <Link key={item.href} to={item.href}
                  className="text-xs transition-colors"
                  style={{ color: 'rgba(255,255,255,0.3)' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.7)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.3)'; }}
                >
                  {item.label}
                </Link>
              ))}
              <span className="text-xs" style={{ color: 'rgba(255,255,255,0.15)' }}>·</span>
              {/* Social icon row in bottom bar */}
              <div className="flex items-center gap-2">
                {SOCIAL_LINKS.map(({ href, icon, label }) => (
                  <a key={label} href={href} aria-label={label}
                    target={href.startsWith('mailto') ? undefined : '_blank'}
                    rel={href.startsWith('mailto') ? undefined : 'noopener noreferrer'}
                    className="flex items-center justify-center h-7 w-7 rounded-md transition-all duration-200"
                    style={{ color: 'rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.03)' }}
                    onMouseEnter={e => {
                      (e.currentTarget as HTMLAnchorElement).style.color = '#c4b5fd';
                      (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(124,58,237,0.15)';
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.3)';
                      (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(255,255,255,0.03)';
                    }}
                  >
                    {icon}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

    </footer>
  );
}

import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import {
  BriefcaseBusiness, Bot, LayoutDashboard, FileText, BookOpen,
  LogOut, User, Menu, X, Home, PlusCircle, Bookmark, Bell, Share2, Trophy, BarChart2, ShieldCheck, Settings2, Gavel,
  Award, CalendarCheck, Building2, TrendingUp, Kanban, BadgeCheck, Wallet2, Zap, IndianRupee,
  Sparkles, Star, Clock, CalendarDays, ShieldAlert, Crown, Lock, Lightbulb,
} from 'lucide-react';import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import NotificationBell from '@/components/NotificationBell';
import { useSubscription } from '@/hooks/useSubscription';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

import Logo from '@/components/ui/Logo';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { profile, signOut } = useAuth();
  const { sub }              = useSubscription();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Plan display config
  const PLAN_META: Record<string, { label: string; cls: string }> = {
    basic:          { label: 'Basic',          cls: 'bg-sky-500/15 text-sky-300 border-sky-500/30' },
    basic_yearly:   { label: 'Basic Yearly',   cls: 'bg-sky-500/15 text-sky-300 border-sky-500/30' },
    gold:           { label: 'Gold',           cls: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30' },
    gold_yearly:    { label: 'Gold Yearly',    cls: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30' },
    premium:        { label: 'Premium',        cls: 'bg-violet-500/20 text-violet-300 border-violet-500/40' },
    premium_yearly: { label: 'Premium Yearly', cls: 'bg-violet-500/20 text-violet-300 border-violet-500/40' },
  };
  const planMeta = sub ? (PLAN_META[sub.plan] ?? { label: sub.plan, cls: 'bg-primary/15 text-primary border-primary/30' }) : null;

  // RentMySkill nav group — shown for all authenticated users
  // Items requiring paid sub (all except the public Home page)
  const RMS_LOCKED_HREFS = new Set([
    '/rent-my-skill/my-skills',
    '/rent-my-skill/requests',
    '/rent-my-skill/bookings',
    '/rent-my-skill/earnings',
    '/rent-my-skill/reviews',
    '/rent-my-skill/create',
  ]);
  const isPaidSub = !!sub;
  // Basic plan cannot create skills (only gold/premium can — same rule as hasAccess elsewhere)
  // For sidebar lock: free (no sub) users see padlock on provider-only routes
  const rmsNav: NavItem[] = [
    { label: 'RentMySkill Home',  href: '/rent-my-skill',               icon: <Sparkles className="h-4 w-4 text-primary" /> },
    { label: 'My Skills',         href: '/rent-my-skill/my-skills',      icon: <Star className="h-4 w-4" /> },
    { label: 'My Requests',       href: '/rent-my-skill/requests',       icon: <Clock className="h-4 w-4" /> },
    { label: 'My Bookings',       href: '/rent-my-skill/bookings',       icon: <CalendarDays className="h-4 w-4" /> },
    { label: 'Skill Earnings',    href: '/rent-my-skill/earnings',       icon: <IndianRupee className="h-4 w-4" /> },
    { label: 'My Reviews',        href: '/rent-my-skill/reviews',        icon: <Star className="h-4 w-4" /> },
    { label: 'Create Skill',      href: '/rent-my-skill/create',         icon: <PlusCircle className="h-4 w-4" /> },
  ];

  const seekerNav: NavItem[] = [
    { label: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
    { label: 'Browse Jobs', href: '/jobs', icon: <BriefcaseBusiness className="h-4 w-4" /> },
    { label: 'Live Marketplace', href: '/live-marketplace', icon: <Zap className="h-4 w-4" /> },
    { label: 'My Applications', href: '/applications', icon: <BookOpen className="h-4 w-4" /> },
    { label: 'Saved Jobs', href: '/saved-jobs', icon: <Bookmark className="h-4 w-4" /> },
    { label: 'Followed Companies', href: '/followed-companies', icon: <Building2 className="h-4 w-4" /> },
    { label: 'Job Alerts', href: '/alerts', icon: <Bell className="h-4 w-4" /> },
    { label: 'Interviews', href: '/interviews', icon: <CalendarCheck className="h-4 w-4" /> },
    { label: 'Skill Assessments', href: '/skill-assessments', icon: <BadgeCheck className="h-4 w-4" /> },
    { label: 'My Badges', href: '/my-badges', icon: <Award className="h-4 w-4" /> },
    { label: 'Salary Insights', href: '/salary-insights', icon: <TrendingUp className="h-4 w-4" /> },
    { label: 'Referrals', href: '/referrals', icon: <Share2 className="h-4 w-4" /> },
    { label: 'Leaderboard', href: '/leaderboard', icon: <Trophy className="h-4 w-4" /> },
    { label: 'Resume Builder', href: '/resume', icon: <FileText className="h-4 w-4" /> },
    { label: 'My Bids', href: '/my-bids', icon: <Gavel className="h-4 w-4" /> },
    { label: 'My Wallet', href: '/wallet', icon: <Wallet2 className="h-4 w-4" /> },
    { label: 'My Earnings', href: '/earnings', icon: <IndianRupee className="h-4 w-4" /> },
    { label: 'AI Career Chat', href: '/chatbot', icon: <Bot className="h-4 w-4 text-accent" /> },
    { label: 'Career Advisor', href: '/career-advice', icon: <Lightbulb className="h-4 w-4 text-accent" /> },
    { label: 'Profile', href: '/profile', icon: <User className="h-4 w-4" /> },
    { label: 'Notification Settings', href: '/notification-preferences', icon: <Settings2 className="h-4 w-4" /> },
  ];

  const employerNav: NavItem[] = [
    { label: 'Dashboard', href: '/employer/dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
    { label: 'Posted Jobs', href: '/employer/jobs', icon: <BriefcaseBusiness className="h-4 w-4" /> },
    { label: 'Live Marketplace', href: '/live-marketplace', icon: <Zap className="h-4 w-4" /> },
    { label: 'Post New Job', href: '/employer/jobs/new', icon: <PlusCircle className="h-4 w-4" /> },
    { label: 'Hiring Pipeline', href: '/employer/hiring', icon: <Kanban className="h-4 w-4" /> },
    { label: 'Company Profile', href: '/employer/company-profile', icon: <Building2 className="h-4 w-4" /> },
    { label: 'Analytics', href: '/employer/analytics', icon: <BarChart2 className="h-4 w-4" /> },
    { label: 'Verification', href: '/employer/verification', icon: <ShieldCheck className="h-4 w-4" /> },
    { label: 'AI Career Chat', href: '/chatbot', icon: <Bot className="h-4 w-4 text-accent" /> },
    { label: 'Career Advisor', href: '/career-advice', icon: <Lightbulb className="h-4 w-4 text-accent" /> },
    { label: 'Profile', href: '/profile', icon: <User className="h-4 w-4" /> },
    { label: 'Notification Settings', href: '/notification-preferences', icon: <Settings2 className="h-4 w-4" /> },
  ];

  const adminNav: NavItem[] = [
    { label: 'RentMySkill Admin', href: '/admin/rent-my-skill', icon: <ShieldAlert className="h-4 w-4 text-primary" /> },
  ];

  const navItems = profile?.role === 'employer' ? employerNav : seekerNav;
  const isAdmin = profile?.role === 'admin';

  const handleSignOut = async () => {
    await signOut();
    toast.success('Signed out');
    navigate('/');
  };

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  const DARK_BG = 'rgba(13,8,32,1)';
  const ACTIVE_BG = 'linear-gradient(135deg,#7c3aed,#9333ea)';
  const ITEM_HOVER = 'rgba(124,58,237,0.12)';
  const BORDER_COLOR = 'rgba(255,255,255,0.07)';

  const sidebarContent = (
    <div className="flex h-full flex-col" style={{ background: DARK_BG }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 shrink-0"
        style={{ borderBottom: `1px solid ${BORDER_COLOR}` }}>
        <div className="inline-flex items-center min-w-0" onClick={() => setMobileOpen(false)}>
          <Logo size="md" href="/" />
        </div>
        <div className="hidden lg:block shrink-0">
          <NotificationBell userId={profile?.id} />
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 p-3 overflow-y-auto">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors"
          style={{ color: 'rgba(255,255,255,0.5)' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = ITEM_HOVER; (e.currentTarget as HTMLElement).style.color = '#fff'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = ''; (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.5)'; }}
        >
          <Home className="h-4 w-4" />
          Back to Home
        </Link>
        <div className="my-2 h-px" style={{ background: BORDER_COLOR }} />
        {navItems.map(item => {
          const isActive = location.pathname === item.href || location.pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              to={item.href}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-all font-medium"
              style={isActive
                ? { background: ACTIVE_BG, color: '#fff' }
                : { color: 'rgba(255,255,255,0.65)' }}
              onMouseEnter={e => { if (!isActive) { (e.currentTarget as HTMLElement).style.background = ITEM_HOVER; (e.currentTarget as HTMLElement).style.color = '#fff'; } }}
              onMouseLeave={e => { if (!isActive) { (e.currentTarget as HTMLElement).style.background = ''; (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.65)'; } }}
            >
              {item.icon}
              {item.label}
            </Link>
          );
        })}

        {/* RentMySkill section */}
        <div className="my-3 h-px" style={{ background: BORDER_COLOR }} />
        <div className="flex items-center justify-between px-3 py-1">
          <p className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: 'rgba(167,139,250,0.6)' }}>
            RentMySkill
          </p>
          {planMeta ? (
            <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${planMeta.cls}`}>
              <Crown className="h-2.5 w-2.5" />
              {planMeta.label}
            </span>
          ) : (
            <Link to="/pricing">
              <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full cursor-pointer transition-colors"
                style={{ border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.4)' }}>
                <Zap className="h-2.5 w-2.5" />
                Free
              </span>
            </Link>
          )}
        </div>
        {rmsNav.map(item => {
          const isActive = location.pathname === item.href || location.pathname.startsWith(item.href + '/');
          const locked   = RMS_LOCKED_HREFS.has(item.href) && !isPaidSub;
          if (locked) {
            return (
              <Link
                key={item.href}
                to="/pricing"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors cursor-pointer"
                style={{ color: 'rgba(255,255,255,0.25)' }}
                title="Requires a paid subscription"
              >
                {item.icon}
                <span className="flex-1 truncate">{item.label}</span>
                <Lock className="h-3 w-3 shrink-0" style={{ color: 'rgba(255,255,255,0.2)' }} />
              </Link>
            );
          }
          return (
            <Link
              key={item.href}
              to={item.href}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-all font-medium"
              style={isActive ? { background: ACTIVE_BG, color: '#fff' } : { color: 'rgba(255,255,255,0.65)' }}
              onMouseEnter={e => { if (!isActive) { (e.currentTarget as HTMLElement).style.background = ITEM_HOVER; (e.currentTarget as HTMLElement).style.color = '#fff'; } }}
              onMouseLeave={e => { if (!isActive) { (e.currentTarget as HTMLElement).style.background = ''; (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.65)'; } }}
            >
              {item.icon}
              {item.label}
            </Link>
          );
        })}

        {/* Admin link */}
        {isAdmin && (
          <>
            <div className="my-2 h-px" style={{ background: BORDER_COLOR }} />
            {adminNav.map(item => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-all font-medium"
                  style={isActive ? { background: ACTIVE_BG, color: '#fff' } : { color: 'rgba(255,255,255,0.65)' }}
                >
                  {item.icon}
                  {item.label}
                </Link>
              );
            })}
          </>
        )}
      </nav>

      {/* Bottom: user profile + sign out */}
      <div className="p-3 shrink-0" style={{ borderTop: `1px solid ${BORDER_COLOR}` }}>
        <div className="flex items-center gap-3 px-3 py-2 mb-1 rounded-lg"
          style={{ background: 'rgba(124,58,237,0.08)' }}>
          <Avatar className="h-8 w-8 shrink-0 ring-2 ring-purple-500/40">
            <AvatarImage src={profile?.avatar_url ?? ''} />
            <AvatarFallback className="text-xs font-bold text-white" style={{ background: 'linear-gradient(135deg,#7c3aed,#9333ea)' }}>{initials}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-white truncate">
              {profile?.full_name || profile?.email}
            </p>
            <p className="text-[10px] capitalize" style={{ color: 'rgba(167,139,250,0.8)' }}>
              {profile?.role?.replace('_', ' ')}
            </p>
          </div>
          <Link to={profile?.role === 'employer' ? '/employer/dashboard' : '/dashboard'} onClick={() => setMobileOpen(false)}>
            <X className="h-3.5 w-3.5" style={{ color: 'rgba(255,255,255,0.3)' }} />
          </Link>
        </div>
        <button
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors"
          style={{ color: 'rgba(255,100,100,0.8)' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,0.08)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = ''; }}
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  const allNavItems = [...navItems, ...rmsNav, ...(isAdmin ? adminNav : [])];
  const currentTitle = allNavItems.find(item => location.pathname === item.href || location.pathname.startsWith(item.href + '/'))?.label || 'Dashboard';

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-64 shrink-0 h-full z-20"
        style={{ background: 'rgba(13,8,32,1)', borderRight: '1px solid rgba(255,255,255,0.07)' }}>
        {sidebarContent}
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0 flex flex-col h-full overflow-hidden relative">
        {/* Mobile header */}
        <header className="md:hidden flex items-center justify-between px-4 py-3 shrink-0 z-40 pt-[env(safe-area-inset-top)]"
          style={{ background: 'rgba(13,8,32,0.97)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          <div className="flex items-center gap-3">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="-ml-2 text-white/70 hover:text-white hover:bg-white/5">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0" style={{ background: 'rgba(13,8,32,1)', border: 'none' }}>
                {sidebarContent}
              </SheetContent>
            </Sheet>
            <Avatar className="h-8 w-8">
              <AvatarImage src={profile?.avatar_url ?? ''} />
              <AvatarFallback className="text-xs font-bold text-white" style={{ background: 'linear-gradient(135deg,#7c3aed,#9333ea)' }}>{initials}</AvatarFallback>
            </Avatar>
            <h1 className="font-semibold text-base text-white truncate max-w-[150px]">{currentTitle}</h1>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <NotificationBell userId={profile?.id} />
          </div>
        </header>

        <main className="flex-1 p-3 md:p-6 overflow-y-auto pb-safe-offset-6 pb-6">
          <div className="flex flex-col min-h-full">
            <div className="mx-auto w-full max-w-7xl flex-1">
              {children}
            </div>
            {/* Global Footer injected into dashboard content */}
            <div className="mt-auto pt-10 mx-auto w-full max-w-7xl">
              <div className="text-center text-sm text-muted-foreground pb-6 border-t pt-6">
                © {new Date().getFullYear()} 360JobAI. All rights reserved.
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

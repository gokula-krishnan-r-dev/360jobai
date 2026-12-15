// @refresh reset
import React, { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import {
  Menu, BriefcaseBusiness, Bot, LayoutDashboard,
  FileText, BookOpen, LogOut, User, ChevronDown, Bell as BellIcon,
  Briefcase, Send, MessageSquare, Gavel, Sun, Moon, Eye, ChevronLeft, ShieldAlert, Plus, Banknote, Zap, Download
} from 'lucide-react';
import Logo from '@/components/ui/Logo';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
// Lazy: LanguageSwitcher imports from '@/i18n/config' which eagerly inits i18next
// + bundles all 9 locale JSONs (~40 KB) — defer until after paint.
const LanguageSwitcher = lazy(() => import('@/components/LanguageSwitcher'));
// Lazy: CurrencySwitcher is non-critical UI — only shown to logged-in users
const CurrencySwitcher = lazy(() => import('@/components/CurrencySwitcher'));
import { supabase } from '@/db/supabase';
import { useRealtimeChannel } from '@/hooks/useRealtimeChannel';
// Lazy: NotificationBell opens a Supabase realtime channel — defer to avoid
// competing with page-level data fetches during initial render.
const NotificationBell = lazy(() => import('@/components/NotificationBell'));
import { useNotifications } from '@/hooks/useNotifications';
import { useTheme } from '@/hooks/useTheme';
// Lazy: NavSearch / NavSearchInline include a full Supabase query hook + combobox
// — not needed until user focuses the search input.
const NavSearch       = lazy(() => import('@/components/NavSearch'));
const NavSearchInline = lazy(() => import('@/components/NavSearchInline'));

function useUnreadCount(userId: string | undefined) {
  const [count, setCount] = useState(0);
  // Defer until after mount so it doesn't compete with LCP network requests
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = 'requestIdleCallback' in window
      ? (window as any).requestIdleCallback(() => setMounted(true), { timeout: 3000 })
      : setTimeout(() => setMounted(true), 1500);
    return () => {
      if ('requestIdleCallback' in window) (window as any).cancelIdleCallback(id);
      else clearTimeout(id);
    };
  }, []);

  const fetchCount = useCallback(async () => {
    if (!userId) { setCount(0); return; }
    const { data } = await supabase.rpc('unread_message_count');
    setCount(typeof data === 'number' ? data : 0);
  }, [userId]);

  useEffect(() => {
    if (mounted) fetchCount();
  }, [mounted, fetchCount]);

  useRealtimeChannel(mounted && userId ? 'navbar-unread' : null, [
    { event: 'INSERT', table: 'messages', callback: fetchCount },
    // UPDATE fires when read_at is set (requires REPLICA IDENTITY FULL on messages table)
    { event: 'UPDATE', table: 'messages', callback: fetchCount },
  ], [userId, fetchCount]);

  return count;
}

import { trackRegisterClick } from '@/lib/gtag';

export default function Navbar() {
  const { user, profile, signOut } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isLight, toggle: toggleTheme, isGrayscale, toggleGrayscale } = useTheme();
  // Defer notification hooks until after mount — avoids competing with LCP network requests
  const [navReady, setNavReady] = useState(false);
  useEffect(() => {
    const id = 'requestIdleCallback' in window
      ? (window as any).requestIdleCallback(() => setNavReady(true), { timeout: 3000 })
      : setTimeout(() => setNavReady(true), 1500);
    return () => {
      if ('requestIdleCallback' in window) (window as any).cancelIdleCallback(id);
      else clearTimeout(id);
    };
  }, []);
  const unread = useUnreadCount(navReady ? user?.id : undefined);
  const { unreadCount: notifUnread, notifications: notifList, loading: notifLoading, markAsRead: notifMarkAsRead, markAllRead: notifMarkAllRead } =
    useNotifications(navReady ? user?.id : undefined, navReady ? (profile?.notification_preferences ?? null) : null);
  const totalBadge = unread + notifUnread;

  const [isHidden, setIsHidden] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // Always show at the very top to prevent glitches
      if (currentScrollY < 50) {
        setIsHidden(false);
      } else if (currentScrollY > lastScrollY.current) {
        // Scrolling down
        setIsHidden(true);
      } else {
        // Scrolling up
        setIsHidden(false);
      }
      
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Restore body scroll + pointer-events when mobile menu closes.
  // Radix Sheet sets overflow:hidden and pointer-events:none on <body>; both
  // must be cleared so the main page can scroll again after the drawer closes.
  useEffect(() => {
    if (!mobileOpen) {
      document.body.style.overflow = '';
      document.body.style.pointerEvents = '';
      document.documentElement.style.overflow = '';
    }
    // Also clean up on unmount in case the component is removed while menu is open
    return () => {
      document.body.style.overflow = '';
      document.body.style.pointerEvents = '';
      document.documentElement.style.overflow = '';
    };
  }, [mobileOpen]);

  const navLinks = [
    { label: t('nav.jobs'),        href: '/jobs' },
    { label: t('nav.freelance'),   href: '/bidding' },
    { label: 'Live Marketplace',   href: '/live-marketplace' },
    { label: 'RentMySkill',        href: '/rent-my-skill' },
    { label: 'AI Resume',          href: '/ai-resume-builder' },
    { label: t('nav.pricing'),     href: '/pricing' },
    { label: t('nav.leaderboard'), href: '/leaderboard' },
    { label: 'Blog',               href: '/blog' },
  ];

  const handleSignOut = async () => {
    await signOut();
    toast.success('Signed out successfully');
    navigate('/');
  };

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : user?.email?.[0]?.toUpperCase() ?? 'U';

  const dashboardHref = profile?.role === 'employer' ? '/employer/dashboard' : '/dashboard';

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-transform duration-300 ease-in-out ${isHidden ? '-translate-y-full' : 'translate-y-0'}`}
      style={{ background: 'rgba(9,5,22,0.97)', borderBottom: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' }}>
      <div className="relative z-10 mx-auto flex h-16 w-full max-w-screen-2xl items-center justify-between px-3 md:px-4 lg:px-8 gap-1 min-w-0">
        {/* Left Section: Logo icon square + brand name */}
        <div className="flex items-center gap-2 shrink-0">
          {location.pathname !== '/' && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 md:h-9 md:w-9 rounded-full text-foreground/70 hover:text-foreground hover:bg-white/10 hover:shadow-sm transition-all duration-200 shrink-0"
              onClick={() => navigate(-1)}
              aria-label="Go back"
            >
              <ChevronLeft className="h-4 w-4 md:h-5 md:w-5" />
            </Button>
          )}
          {/* Icon square + brand name — matches Image 5 */}
          <div className="shrink-0 flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: 'linear-gradient(135deg,#1a0a4a,#2d1060)', border: '1px solid rgba(139,92,246,0.35)' }}>
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
                <path d="M12 2 L19 6 L19 12 C19 16.5 15.5 20.5 12 22 C8.5 20.5 5 16.5 5 12 L5 6 Z" fill="none" stroke="#a78bfa" strokeWidth="1.5" strokeLinejoin="round"/>
                <path d="M12 5 L16 13 L12 11 L8 13 Z" fill="#a78bfa" opacity="0.8"/>
              </svg>
            </div>
            <Logo size="md" href={location.pathname === '/' ? '' : '/'} />
          </div>
        </div>

        {/* Desktop nav — scrollable row; items shrink px at md, full at lg */}
        <nav className="hidden md:flex items-center min-w-0 flex-1 overflow-x-auto scrollbar-none mx-1 lg:mx-2" style={{ scrollbarWidth: 'none' }}>
          {user && profile && (
            <Link
              to={dashboardHref}
              className="flex items-center gap-1 rounded-md px-2 py-1.5 lg:px-3 lg:py-2 text-[11px] lg:text-[13px] font-semibold transition-all whitespace-nowrap"
              style={
                location.pathname === dashboardHref || location.pathname.startsWith(dashboardHref + '/')
                  ? { color: '#c4b5fd', background: 'rgba(124,58,237,0.15)' }
                  : { color: 'rgba(255,255,255,0.65)' }
              }
            >
              <LayoutDashboard className="h-3 w-3 lg:h-3.5 lg:w-3.5 shrink-0" />
              Dashboard
            </Link>
          )}
          {navLinks.map(link => {
            const active = location.pathname === link.href || location.pathname.startsWith(link.href + '/');
            return (
              <Link
                key={link.href}
                to={link.href}
                className="flex items-center gap-1 rounded-md px-2 py-1.5 lg:px-3 lg:py-2 text-[11px] lg:text-[13px] font-medium transition-all whitespace-nowrap"
                style={
                  active
                    ? { color: '#c4b5fd', background: 'rgba(124,58,237,0.15)' }
                    : { color: 'rgba(255,255,255,0.6)' }
                }
              >
                {link.label === 'Live Marketplace' && (
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: '#a78bfa' }} />
                    <span className="relative inline-flex rounded-full h-2 w-2" style={{ background: '#a78bfa' }} />
                  </span>
                )}
                {link.label}
              </Link>
            );
          })}
          {/* Install App */}
          <Link
            to="/app-library"
            className="flex items-center gap-1 rounded-md px-2 py-1.5 lg:px-3 lg:py-2 text-[11px] lg:text-[13px] font-medium transition-all whitespace-nowrap"
            style={
              location.pathname === '/app-library'
                ? { color: '#c4b5fd', background: 'rgba(124,58,237,0.15)' }
                : { color: 'rgba(255,255,255,0.6)' }
            }
          >
            <Download className="h-3 w-3 lg:h-3.5 lg:w-3.5 shrink-0" />
            Install App
          </Link>
        </nav>

        {/* Desktop right: controls + avatar — compresses at md→lg */}
        <div className="hidden md:flex items-center gap-0.5 lg:gap-1 shrink-0">
          {/* Language + Currency: hide text labels at md→lg to save space */}
          <span className="flex items-center gap-0.5 lg:gap-1 shrink-0">
            <Suspense fallback={null}><LanguageSwitcher /></Suspense>
            <Suspense fallback={null}><CurrencySwitcher /></Suspense>
          </span>
          <Suspense fallback={null}><NavSearch /></Suspense>
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleTheme}
            className="px-1.5 lg:px-2 text-white/70 hover:text-foreground hover:bg-white/5 shrink-0 rounded-md"
            aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            {isLight ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </Button>
          <div className="w-px h-5 bg-border mx-0.5 lg:mx-1" />
          {user && profile ? (
            <>
              <Link to="/messages">
                <Button variant="ghost" size="sm" className="relative text-white/70 hover:text-foreground hover:bg-white/5 px-2 rounded-md">
                  <MessageSquare className="h-4 w-4" />
                  {unread > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-white px-1">
                      {unread > 9 ? '9+' : unread}
                    </span>
                  )}
                </Button>
              </Link>
              <Suspense fallback={null}>
                <NotificationBell
                  userId={user.id}
                  externalData={{
                    notifications: notifList,
                    unreadCount: notifUnread,
                    loading: notifLoading,
                    markAsRead: notifMarkAsRead,
                    markAllRead: notifMarkAllRead,
                  }}
                />
              </Suspense>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="group flex items-center gap-1.5 h-9 px-2 hover:bg-white/5 rounded-md">
                    <Avatar className="h-7 w-7 ring-2 ring-primary/40">
                      <AvatarImage src={profile.avatar_url ?? ''} />
                      <AvatarFallback className="text-xs font-bold" style={{ background: 'linear-gradient(135deg,#7c3aed,#9333ea)', color: '#fff' }}>{initials}</AvatarFallback>
                    </Avatar>
                    <ChevronDown className="h-3.5 w-3.5 text-white/50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem asChild>
                    <Link to={dashboardHref} className="flex items-center gap-2">
                      <LayoutDashboard className="h-4 w-4" /> Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/profile" className="flex items-center gap-2">
                      <User className="h-4 w-4" /> Profile
                    </Link>
                  </DropdownMenuItem>
                  {profile.role === 'job_seeker' && (
                    <>
                      <DropdownMenuItem asChild>
                        <Link to="/resume" className="flex items-center gap-2">
                          <FileText className="h-4 w-4" /> Resume
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/applications" className="flex items-center gap-2">
                          <BookOpen className="h-4 w-4" /> Applications
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/my-bids" className="flex items-center gap-2">
                          <Send className="h-4 w-4" /> My Bids
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/subscription" className="flex items-center gap-2">
                          <BellIcon className="h-4 w-4" /> Subscription
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/followed-companies" className="flex items-center gap-2">
                          <BellIcon className="h-4 w-4" /> Followed Companies
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}
                  {profile.role === 'employer' && (
                    <>
                      <DropdownMenuItem asChild>
                        <Link to="/employer/jobs" className="flex items-center gap-2">
                          <BriefcaseBusiness className="h-4 w-4" /> My Jobs
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/freelance/my-projects" className="flex items-center gap-2">
                          <Briefcase className="h-4 w-4" /> Freelance Projects
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}
                  {profile.role === 'admin' && (
                    <>
                      <DropdownMenuItem asChild>
                        <Link to="/admin/fraud-monitoring" className="flex items-center gap-2">
                          <ShieldAlert className="w-4 h-4" />
                          Fraud Monitoring
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/admin/withdrawals" className="flex items-center gap-2">
                          <Banknote className="h-4 w-4" /> Withdrawals
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/admin/task-applications" className="flex items-center gap-2">
                          <Briefcase className="h-4 w-4" /> Task Applications
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/admin/blog" className="flex items-center gap-2">
                          <FileText className="h-4 w-4" /> Manage Blog
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuItem asChild>
                    <Link to="/messages" className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4" />
                      Messages
                      {unread > 0 && (
                        <span className="ml-auto flex h-4 min-w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground px-1">
                          {unread > 9 ? '9+' : unread}
                        </span>
                      )}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="text-destructive gap-2">
                    <LogOut className="h-4 w-4" /> Sign Out
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <div className="px-2 py-1.5" />
                </DropdownMenuContent>
              </DropdownMenu>
              {/* Desktop more-menu sheet */}
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="sm" className="px-2 text-white/70 hover:text-foreground hover:bg-white/5 rounded-md">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-72 border-l border-border bg-slate-950/95 p-0 flex flex-col overflow-hidden [&>button:first-of-type]:hidden">
                  <div className="flex items-center justify-between border-b border-border px-4 py-4 shrink-0">
                    <div onClick={() => setMobileOpen(false)} className="flex items-center">
                      <Logo size="sm" href={location.pathname === '/' ? '' : '/'} />
                    </div>
                    <div className="flex items-center gap-1">
                      <Suspense fallback={null}><LanguageSwitcher /></Suspense>
                      <Suspense fallback={null}><CurrencySwitcher /></Suspense>
                    </div>
                  </div>
                  <Suspense fallback={null}><NavSearchInline onNavigate={() => setMobileOpen(false)} /></Suspense>
                  <nav className="flex flex-col gap-1 p-4 flex-1 overflow-y-auto overscroll-contain" style={{ paddingBottom: 'calc(2rem + env(safe-area-inset-bottom))' }}>
                    {navLinks.map(link => {
                      const active = location.pathname === link.href;
                      return (
                        <Link
                          key={link.href}
                          to={link.href}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                            active
                              ? 'bg-primary/15 text-primary shadow-[inset_2px_0_0_0_hsl(var(--primary))]'
                              : 'text-white/70 hover:bg-white/5 hover:text-foreground'
                          }`}
                        >
                          {link.label}
                        </Link>
                      );
                    })}
                    {user && (
                      <>
                        <div className="my-2 h-px bg-border" />
                        <Link to={dashboardHref} onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md text-white/80 hover:bg-white/5 hover:text-foreground">
                          <LayoutDashboard className="h-4 w-4" /> Dashboard
                        </Link>
                        <Link to="/messages" onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md text-white/80 hover:bg-white/5 hover:text-foreground">
                          <MessageSquare className="h-4 w-4" /> Messages
                          {unread > 0 && (
                            <span className="ml-auto flex h-4 min-w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-white px-1">
                              {unread > 9 ? '9+' : unread}
                            </span>
                          )}
                        </Link>
                        <Link to="/profile" onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md text-white/80 hover:bg-white/5 hover:text-foreground">
                          <User className="h-4 w-4" /> Profile
                        </Link>
                        <Link to="/app-library" onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md text-white/80 hover:bg-white/5 hover:text-foreground">
                          <Download className="h-4 w-4" /> Install App
                        </Link>
                        <div className="my-2 h-px bg-border" />
                        <button onClick={handleSignOut}
                          className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md text-destructive hover:bg-destructive/10">
                          <LogOut className="h-4 w-4" /> Sign Out
                        </button>
                      </>
                    )}
                    {!user && (
                      <>
                        <div className="my-2 h-px bg-border" />
                        <Link to="/app-library" onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md text-white/70 hover:bg-white/5">
                          <Download className="h-4 w-4" /> Install App
                        </Link>
                        <Link to="/login" onClick={() => setMobileOpen(false)}
                          className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-white/70 hover:bg-white/5">
                          Sign In
                        </Link>
                        <Link to="/register" onClick={() => setMobileOpen(false)}
                          className="flex items-center px-3 py-2 text-sm font-semibold rounded-md text-white"
                          style={{ background: 'linear-gradient(135deg,#7c3aed,#9333ea)' }}>
                          Get Started
                        </Link>
                      </>
                    )}
                  </nav>
                </SheetContent>
              </Sheet>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm" className="px-3 text-[13px] font-medium text-white/70 hover:text-foreground hover:bg-white/8 rounded-md shrink-0 border border-white/10 hover:border-white/20">
                  {t('nav.signIn')}
                </Button>
              </Link>
              <Link to="/register">
                <Button
                  size="sm"
                  className="px-4 text-[13px] font-semibold text-white shrink-0 rounded-md shadow-[0_0_16px_rgba(124,58,237,0.4)] hover:shadow-[0_0_24px_rgba(124,58,237,0.6)] transition-shadow"
                  style={{ background: 'linear-gradient(135deg,#7c3aed,#9333ea)' }}
                  onClick={() => trackRegisterClick('navbar')}
                >
                  Get Started
                </Button>
              </Link>
              {/* Hamburger for guest mobile */}
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <Button aria-label="Toggle mobile menu" variant="ghost" size="sm" className="md:hidden landscape:hidden p-2 text-white/70 hover:text-foreground hover:bg-white/5">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-72 border-l border-border bg-slate-950/95 p-0 flex flex-col overflow-hidden [&>button:first-of-type]:hidden">
                  <div className="flex items-center justify-between border-b border-border px-4 py-4 shrink-0">
                    <div onClick={() => setMobileOpen(false)}>
                      <Logo size="sm" href={location.pathname === '/' ? '' : '/'} />
                    </div>
                  </div>
                  <Suspense fallback={null}><NavSearchInline onNavigate={() => setMobileOpen(false)} /></Suspense>
                  <nav className="flex flex-col gap-1 p-4 flex-1 overflow-y-auto">
                    {navLinks.map(link => {
                      const active = location.pathname === link.href;
                      return (
                        <Link key={link.href} to={link.href} onClick={() => setMobileOpen(false)}
                          className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${active ? 'bg-primary/15 text-primary' : 'text-white/70 hover:bg-white/5 hover:text-foreground'}`}>
                          {link.label}
                        </Link>
                      );
                    })}
                    <div className="my-2 h-px bg-border" />
                    <Link to="/app-library" onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md text-white/70 hover:bg-white/5">
                      <Download className="h-4 w-4" /> Install App
                    </Link>
                    <Link to="/login" onClick={() => setMobileOpen(false)}
                      className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-white/70 hover:bg-white/5">
                      Sign In
                    </Link>
                    <Link to="/register" onClick={() => setMobileOpen(false)}
                      className="flex items-center px-3 py-2 text-sm font-semibold rounded-md text-white"
                      style={{ background: 'linear-gradient(135deg,#7c3aed,#9333ea)' }}>
                      Get Started
                    </Link>
                  </nav>
                </SheetContent>
              </Sheet>
            </>
          )}
        </div>

        {/* Mobile-only hamburger (when authenticated, shown alongside avatar) */}
        <div className="md:hidden landscape:hidden flex items-center gap-1.5">
          {user && profile ? (
            <>
              <Suspense fallback={null}>
                <NotificationBell
                  userId={user.id}
                  externalData={{
                    notifications: notifList,
                    unreadCount: notifUnread,
                    loading: notifLoading,
                    markAsRead: notifMarkAsRead,
                    markAllRead: notifMarkAllRead,
                  }}
                />
              </Suspense>
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <button className="flex h-8 w-8 items-center justify-center rounded-full relative"
                    style={{ background: 'linear-gradient(135deg,#7c3aed,#9333ea)' }}
                    aria-label="Toggle mobile menu">
                    <span className="text-xs font-bold text-white">{initials}</span>
                    {totalBadge > 0 && (
                      <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-white pointer-events-none">
                        {totalBadge > 99 ? '99+' : totalBadge}
                      </span>
                    )}
                  </button>
                </SheetTrigger>
                <SheetContent side="right" className="w-72 border-l border-border bg-slate-950/95 p-0 flex flex-col overflow-hidden [&>button:first-of-type]:hidden">
                  <div className="flex items-center justify-between border-b border-border px-4 py-4 shrink-0">
                    <div onClick={() => setMobileOpen(false)}>
                      <Logo size="sm" href={location.pathname === '/' ? '' : '/'} />
                    </div>
                    <div className="flex items-center gap-1">
                      <Suspense fallback={null}><LanguageSwitcher /></Suspense>
                      <Suspense fallback={null}><CurrencySwitcher /></Suspense>
                    </div>
                  </div>
                  <Suspense fallback={null}><NavSearchInline onNavigate={() => setMobileOpen(false)} /></Suspense>
                  <nav className="flex flex-col gap-1 p-4 flex-1 overflow-y-auto overscroll-contain" style={{ paddingBottom: 'calc(2rem + env(safe-area-inset-bottom))' }}>
                    {navLinks.map(link => {
                      const active = location.pathname === link.href;
                      return (
                        <Link key={link.href} to={link.href} onClick={() => setMobileOpen(false)}
                          className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${active ? 'bg-primary/15 text-primary shadow-[inset_2px_0_0_0_hsl(var(--primary))]' : 'text-white/70 hover:bg-white/5 hover:text-foreground'}`}>
                          {link.label}
                        </Link>
                      );
                    })}
                    <div className="my-2 h-px bg-border" />
                    <Link to={dashboardHref} onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md text-white/80 hover:bg-white/5">
                      <LayoutDashboard className="h-4 w-4" /> Dashboard
                    </Link>
                    <Link to="/messages" onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md text-white/80 hover:bg-white/5">
                      <MessageSquare className="h-4 w-4" /> Messages
                      {unread > 0 && (
                        <span className="ml-auto flex h-4 min-w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-white px-1">
                          {unread > 9 ? '9+' : unread}
                        </span>
                      )}
                    </Link>
                    <Link to="/profile" onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md text-white/80 hover:bg-white/5">
                      <User className="h-4 w-4" /> Profile
                    </Link>
                    <Link to="/app-library" onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md text-white/80 hover:bg-white/5">
                      <Download className="h-4 w-4" /> Install App
                    </Link>
                    <div className="my-2 h-px bg-border" />
                    <button onClick={handleSignOut}
                      className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md text-destructive hover:bg-destructive/10">
                      <LogOut className="h-4 w-4" /> Sign Out
                    </button>
                  </nav>
                </SheetContent>
              </Sheet>
            </>
          ) : (
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button aria-label="Toggle mobile menu" variant="ghost" size="sm" className="p-2 relative text-white/70 hover:text-foreground hover:bg-white/5">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72 border-l border-border bg-slate-950/95 p-0 flex flex-col overflow-hidden [&>button:first-of-type]:hidden">
                <div className="flex items-center justify-between border-b border-border px-4 py-4 shrink-0">
                  <div onClick={() => setMobileOpen(false)}>
                    <Logo size="sm" href={location.pathname === '/' ? '' : '/'} />
                  </div>
                </div>
                <Suspense fallback={null}><NavSearchInline onNavigate={() => setMobileOpen(false)} /></Suspense>
                <nav className="flex flex-col gap-1 p-4 flex-1 overflow-y-auto">
                  {navLinks.map(link => {
                    const active = location.pathname === link.href;
                    return (
                      <Link key={link.href} to={link.href} onClick={() => setMobileOpen(false)}
                        className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${active ? 'bg-primary/15 text-primary' : 'text-white/70 hover:bg-white/5 hover:text-foreground'}`}>
                        {link.label}
                      </Link>
                    );
                  })}
                  <div className="my-2 h-px bg-border" />
                  <Link to="/app-library" onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md text-white/70 hover:bg-white/5">
                    <Download className="h-4 w-4" /> Install App
                  </Link>
                  <Link to="/login" onClick={() => setMobileOpen(false)}
                    className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-white/70 hover:bg-white/5">
                    Sign In
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)}
                    className="flex items-center px-3 py-2 text-sm font-semibold rounded-md text-white"
                    style={{ background: 'linear-gradient(135deg,#7c3aed,#9333ea)' }}>
                    Get Started
                  </Link>
                </nav>
              </SheetContent>
            </Sheet>
          )}
        </div>
      </div>
    </header>
  );
}

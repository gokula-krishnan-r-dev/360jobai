import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Briefcase, Gavel, MessageSquare, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const guestTabs = [
  { href: '/',        icon: Home,        label: 'Home' },
  { href: '/jobs',    icon: Briefcase,   label: 'Jobs' },
  { href: '/bidding', icon: Gavel,       label: 'Freelance' },
  { href: '/login',   icon: User,        label: 'Sign In' },
];

const seekerTabs = [
  { href: '/',           icon: Home,           label: 'Home' },
  { href: '/jobs',       icon: Briefcase,      label: 'Jobs' },
  { href: '/bidding',    icon: Gavel,          label: 'Freelance' },
  { href: '/messages',   icon: MessageSquare,  label: 'Messages' },
  { href: '/dashboard',  icon: User,           label: 'Profile' },
];

const employerTabs = [
  { href: '/',                    icon: Home,           label: 'Home' },
  { href: '/employer/jobs',       icon: Briefcase,      label: 'Jobs' },
  { href: '/bidding',             icon: Gavel,          label: 'Freelance' },
  { href: '/messages',            icon: MessageSquare,  label: 'Messages' },
  { href: '/employer/dashboard',  icon: User,           label: 'Profile' },
];

export default function BottomNav() {
  const { user, profile } = useAuth();
  const { pathname } = useLocation();

  const tabs = !user
    ? guestTabs
    : profile?.role === 'employer'
    ? employerTabs
    : seekerTabs;

  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-50 backdrop-blur-md border-t landscape:hidden"
      style={{ background: 'rgba(13,8,32,0.97)', borderColor: 'rgba(255,255,255,0.08)', paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="flex items-stretch h-16">
        {tabs.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || (href !== '/' && pathname.startsWith(href));
          return (
            <Link
              key={href}
              to={href}
              className="relative flex flex-1 flex-col items-center justify-center gap-0.5 min-h-12 transition-colors"
              style={{ color: active ? '#a78bfa' : 'rgba(255,255,255,0.45)' }}
            >
              <Icon className="h-5 w-5 shrink-0" strokeWidth={active ? 2.5 : 1.8} />
              <span className="text-[10px] font-medium leading-none">{label}</span>
              {active && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full" style={{ background: '#a78bfa' }} />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

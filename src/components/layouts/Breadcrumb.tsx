import React, { useMemo } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { routes } from '@/routes';

// ── Segment label overrides for dynamic path params ──────────────────────────
// When a segment is a param (e.g. :id, :slug), we show a cleaner label.
const PARAM_LABELS: Record<string, string> = {
  ':id':       'Detail',
  ':slug':     'Article',
  ':type':     'Category',
  ':category': 'Category',
};

// ── Parent map: child path → logical parent path ─────────────────────────────
// Defines the breadcrumb hierarchy beyond simple path nesting.
const PARENT_MAP: Record<string, string> = {
  '/jobs':                          '/',
  '/freelance':                     '/',
  '/bidding':                       '/',
  '/blog':                          '/',
  '/news':                          '/',
  '/rent-my-skill':                 '/',
  '/rent-my-skill/search':          '/rent-my-skill',
  '/rent-my-skill/categories':      '/rent-my-skill',
  '/rent-my-skill/create':          '/rent-my-skill',
  '/rent-my-skill/my-skills':       '/rent-my-skill',
  '/rent-my-skill/requests':        '/rent-my-skill',
  '/rent-my-skill/bookings':        '/rent-my-skill',
  '/rent-my-skill/earnings':        '/rent-my-skill',
  '/rent-my-skill/reviews':         '/rent-my-skill',
  '/dashboard':                     '/',
  '/employer/dashboard':            '/',
  '/employer/jobs':                 '/employer/dashboard',
  '/employer/jobs/new':             '/employer/jobs',
  '/employer/hiring':               '/employer/dashboard',
  '/employer/analytics':            '/employer/dashboard',
  '/employer/company-profile':      '/employer/dashboard',
  '/employer/verification':         '/employer/dashboard',
  '/employer/freelance/manage':     '/employer/dashboard',
  '/employer/freelance/post':       '/employer/freelance/manage',
  '/employer/micro-tasks':          '/employer/dashboard',
  '/employer/micro-tasks/new':      '/employer/micro-tasks',
  '/applications':                  '/dashboard',
  '/saved-jobs':                    '/dashboard',
  '/alerts':                        '/dashboard',
  '/referrals':                     '/dashboard',
  '/my-bids':                       '/dashboard',
  '/freelance/my-bids':             '/dashboard',
  '/wallet':                        '/dashboard',
  '/earnings':                      '/dashboard',
  '/subscription':                  '/dashboard',
  '/skill-assessments':             '/dashboard',
  '/my-badges':                     '/dashboard',
  '/interviews':                    '/dashboard',
  '/followed-companies':            '/dashboard',
  '/resume':                        '/dashboard',
  '/freelance/my-projects':         '/freelance',
  '/freelance/saved':               '/freelance',
  '/messages':                      '/',
  '/chatbot':                       '/',
  '/career-advice':                 '/',
  '/leaderboard':                   '/',
  '/starter-kit':                   '/dashboard',
  '/profile':                       '/dashboard',
  '/admin/blog':                    '/',
  '/admin/blog/new':                '/admin/blog',
  '/admin/fraud-monitoring':        '/',
  '/admin/withdrawals':             '/',
  '/admin/task-applications':       '/',
  '/admin/releases':                '/',
  '/admin/rent-my-skill':           '/rent-my-skill',
};

// ── Route name lookup (pattern → label) — lazy-initialized to avoid TDZ ────
// routes.tsx uses lazy() React imports; evaluating it at module scope risks a
// circular-module / TDZ crash. We build the map on first access instead.
let _routeNameMap: Map<string, string> | null = null;
function getRouteNameMap(): Map<string, string> {
  if (_routeNameMap) return _routeNameMap;
  _routeNameMap = new Map<string, string>();
  for (const r of routes) {
    _routeNameMap.set(r.path, r.name);
  }
  return _routeNameMap;
}

// Match a concrete path against a route pattern (handles :param segments)
function matchPattern(pattern: string, path: string): boolean {
  const patParts = pattern.split('/').filter(Boolean);
  const pathParts = path.split('/').filter(Boolean);
  if (patParts.length !== pathParts.length) return false;
  return patParts.every((p, i) => p.startsWith(':') || p === pathParts[i]);
}

// Get label for a concrete path
function labelForPath(path: string): string {
  const map = getRouteNameMap();
  // Exact match first
  if (map.has(path)) return map.get(path)!;
  // Pattern match
  for (const [pattern, name] of map) {
    if (matchPattern(pattern, path)) return name;
  }
  // Fallback: capitalise last segment
  const seg = path.split('/').filter(Boolean).pop() ?? '';
  return seg.charAt(0).toUpperCase() + seg.slice(1).replace(/-/g, ' ');
}

// Build the full ancestor chain for a given path
function buildCrumbs(pathname: string): Array<{ label: string; href: string }> {
  const crumbs: Array<{ label: string; href: string }> = [];
  const visited = new Set<string>();
  let current = pathname;

  while (current && current !== '/' && !visited.has(current)) {
    visited.add(current);
    crumbs.unshift({ label: labelForPath(current), href: current });

    // Check explicit parent map first
    if (PARENT_MAP[current]) {
      current = PARENT_MAP[current];
      continue;
    }

    // Derive parent by stripping last segment
    const parts = current.split('/').filter(Boolean);
    if (parts.length <= 1) break;
    parts.pop();
    current = '/' + parts.join('/');
  }

  return crumbs;
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function Breadcrumb() {
  const { pathname } = useLocation();
  useParams(); // subscribe to param changes for re-render on navigation

  const crumbs = useMemo(() => buildCrumbs(pathname), [pathname]);

  // Only show on non-root inner pages, desktop only
  if (pathname === '/' || crumbs.length === 0) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className="hidden md:flex items-center w-full"
      style={{
        background: 'rgba(9,5,22,0.85)',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
      }}
    >
      <div className="mx-auto w-full max-w-screen-2xl px-8 py-2 flex items-center gap-1.5 min-w-0">
        {/* Home icon */}
        <Link
          to="/"
          aria-label="Home"
          className="flex items-center shrink-0 transition-colors"
          style={{ color: 'rgba(255,255,255,0.35)' }}
          onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.color = '#c4b5fd'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.35)'; }}
        >
          <Home className="h-3.5 w-3.5" />
        </Link>

        {crumbs.map((crumb, i) => {
          const isLast = i === crumbs.length - 1;
          return (
            <React.Fragment key={crumb.href}>
              <ChevronRight className="h-3 w-3 shrink-0" style={{ color: 'rgba(255,255,255,0.2)' }} />
              {isLast ? (
                <span
                  className="text-xs font-medium truncate max-w-[200px]"
                  style={{ color: '#c4b5fd' }}
                  aria-current="page"
                >
                  {crumb.label}
                </span>
              ) : (
                <Link
                  to={crumb.href}
                  className="text-xs truncate max-w-[160px] transition-colors"
                  style={{ color: 'rgba(255,255,255,0.45)' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.color = '#c4b5fd'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.45)'; }}
                >
                  {crumb.label}
                </Link>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </nav>
  );
}

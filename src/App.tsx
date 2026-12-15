import React, { useEffect, Suspense, lazy, useState } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';
import IntersectObserver from '@/components/common/IntersectObserver';
import { Toaster } from '@/components/ui/sonner';
import { AuthProvider } from '@/contexts/AuthContext';
import { CurrencyProvider } from '@/contexts/CurrencyContext';
import { TooltipProvider } from '@/components/ui/tooltip';
import { routes } from './routes';
import { trackPageView } from '@/lib/gtag';
// i18n is deferred in main.tsx — no eager import here

// Lazy-load non-critical global widgets — excluded from initial JS bundle
const VoiceAssistant         = lazy(() => import('@/components/VoiceAssistant'));
const SocialProofToast       = lazy(() => import('@/components/SocialProofToast'));
const NewJobNotification     = lazy(() => import('@/components/NewJobNotification'));
const PushPermissionPrompt   = lazy(() => import('@/components/PushPermissionPrompt'));
const AppInstallBanner       = lazy(() => import('@/components/AppInstallBanner'));

/** Scrolls to top on every route change + fires Google Ads remarketing page_view */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    trackPageView(pathname);
  }, [pathname]);
  return null;
}

/** Minimal full-screen spinner shown while a lazy page chunk loads */
function PageLoader() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] bg-background gap-4 p-8">
      <div className="w-full max-w-4xl space-y-4">
        <div className="h-48 w-full animate-pulse rounded-2xl bg-muted/60" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="h-32 w-full animate-pulse rounded-xl bg-muted/40" />
          <div className="h-32 w-full animate-pulse rounded-xl bg-muted/40" />
          <div className="h-32 w-full animate-pulse rounded-xl bg-muted/40" />
        </div>
      </div>
    </div>
  );
}

/**
 * Delays mounting non-critical widgets until after the first paint + idle
 * period — ensures they never compete with LCP resources.
 */
function DeferredWidgets() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // requestIdleCallback when available, otherwise 2s fallback
    const schedule = (cb: () => void) =>
      'requestIdleCallback' in window
        ? (window as any).requestIdleCallback(cb, { timeout: 3000 })
        : setTimeout(cb, 2000);
    const id = schedule(() => setReady(true));
    return () => {
      if ('requestIdleCallback' in window) (window as any).cancelIdleCallback(id);
      else clearTimeout(id);
    };
  }, []);
  if (!ready) return null;
  return (
    <>
      <Suspense fallback={null}><VoiceAssistant /></Suspense>
      <Suspense fallback={null}><SocialProofToast /></Suspense>
      <Suspense fallback={null}><NewJobNotification /></Suspense>
      <Suspense fallback={null}><PushPermissionPrompt /></Suspense>
      <Suspense fallback={null}><AppInstallBanner /></Suspense>
    </>
  );
}

/**
 * Prefetches the JS chunks for the most-visited routes during browser idle time.
 * This makes navigation to /jobs, /rent-my-skill, /freelance, etc. feel instant
 * because the chunk is already in the browser's module cache before the user clicks.
 */
function IdlePrefetch() {
  useEffect(() => {
    const schedule = (cb: () => void) =>
      'requestIdleCallback' in window
        ? (window as any).requestIdleCallback(cb, { timeout: 5000 })
        : setTimeout(cb, 3000);

    schedule(() => {
      // Tier 1 — highest traffic routes
      import('@/pages/Jobs');
      import('@/pages/rentmyskill/RentMySkillHome');
      import('@/pages/rentmyskill/RentMySkillSearch');
    });

    // Tier 2 — secondary routes, a bit later
    schedule(() => {
      import('@/pages/FreelanceMarketplace');
      import('@/pages/auth/Login');
      import('@/pages/auth/Register');
      import('@/pages/Pricing');
    });
  }, []);
  return null;
}

/**
 * Single-root app shell.
 */
const App: React.FC = () => (
  <AuthProvider>
    <CurrencyProvider>
      <TooltipProvider delayDuration={300}>
        <BrowserRouter>
          <ScrollToTop />
          <IdlePrefetch />
          <IntersectObserver />
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {routes.map(route => (
                <Route key={route.path} path={route.path} element={route.element} />
              ))}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
          {/* VoiceAssistant — deferred into DeferredWidgets so it mounts after idle,
              not immediately after first paint (was causing a long task on load) */}
          <Toaster richColors position="top-right" />
          {/* All secondary widgets deferred until browser is idle.
              MUST be inside BrowserRouter — widgets like AppInstallBanner use <Link> */}
          <DeferredWidgets />
        </BrowserRouter>
      </TooltipProvider>
    </CurrencyProvider>
  </AuthProvider>
);

export default App;

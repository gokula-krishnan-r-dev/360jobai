/**
 * AppLibraryPage — /app-library
 *
 * Real app install flow:
 *  • Splash screen with animated logo + tagline
 *  • Android: direct APK download (real file from Supabase Storage)
 *  • iOS: direct IPA download from Supabase Storage + PWA Safari fallback
 *  • No "Add to Home Screen" framing — branded as real app install
 *  • No permission requests
 */

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import MainLayout from '@/components/layouts/MainLayout';
import PageMeta from '@/components/common/PageMeta';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ArrowDownToLine, CheckCircle2, Share2,
  Bot, BriefcaseBusiness, FileText, Bell, TrendingUp, Users,
  Zap, Shield, Wifi, Star, ChevronRight, X,
} from 'lucide-react';

// ── Platform detection ────────────────────────────────────────────────────────
function isIOS()     { return /iphone|ipad|ipod/i.test(navigator.userAgent); }
function isAndroid() { return /android/i.test(navigator.userAgent); }
function isInstalled() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true
  );
}
function fmtBytes(b: number | null) {
  if (!b) return null;
  return b < 1048576 ? `${(b / 1024).toFixed(0)} KB` : `${(b / 1048576).toFixed(1)} MB`;
}

interface Release {
  version: string;
  download_url: string;
  file_size_bytes: number | null;
  release_notes: string | null;
  downloads: number;
}

interface Releases {
  android: Release | null;
  ios: Release | null;
}

const FEATURES = [
  { icon: Bot,               title: 'AI Career Coach',       desc: 'Personalised guidance powered by NVIDIA NIM' },
  { icon: BriefcaseBusiness, title: 'AI Job Matching',       desc: 'Smart matches based on your skills & goals' },
  { icon: FileText,          title: 'Resume Builder',        desc: 'ATS-optimised resumes in minutes' },
  { icon: Bell,              title: 'Instant Job Alerts',    desc: 'Push notifications for new matching jobs' },
  { icon: TrendingUp,        title: 'Salary Insights',       desc: 'Real-time salary trends across India' },
  { icon: Users,             title: 'Freelance Marketplace', desc: 'Bid on projects and earn on your schedule' },
];

const IOS_STEPS = [
  { step: 1, text: 'Open 360jobai.com in Safari on your iPhone' },
  { step: 2, text: 'Tap the Share button (square with arrow) at the bottom' },
  { step: 3, text: 'Scroll down and tap "Add to Home Screen"' },
  { step: 4, text: 'Tap "Add" in the top-right corner — you\'re done!' },
];

// ── Splash Screen ─────────────────────────────────────────────────────────────
function SplashScreen({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2400);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-gradient-to-br from-[#0c0a14] via-[#1a0a2e] to-[#0c0a14]"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.5 }}
    >
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-violet-600/20 blur-3xl" />
        <div className="absolute top-1/2 left-1/4 w-48 h-48 rounded-full bg-purple-500/10 blur-2xl" />
      </div>

      <motion.div
        className="relative flex flex-col items-center gap-6"
        initial={{ opacity: 0, scale: 0.7, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', damping: 18, stiffness: 200, delay: 0.1 }}
      >
        {/* App icon */}
        <div className="relative">
          <div className="absolute inset-0 rounded-[28px] bg-violet-500/30 blur-xl scale-125" />
          <img
            src="/logo192.png"
            alt="360JOBAi"
            className="relative h-28 w-28 rounded-[28px] border-2 border-violet-400/30 shadow-2xl object-contain bg-white/5 p-3"
          />
        </div>

        {/* Brand name */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <h1 className="text-3xl font-black text-white tracking-tight">360JobAI</h1>
          <p className="text-sm text-violet-300/80 mt-1 font-medium">India's #1 AI-Powered Job Portal</p>
        </motion.div>

        {/* Stars */}
        <motion.div
          className="flex items-center gap-1"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
        >
          {[...Array(5)].map((_, i) => (
            <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
          ))}
          <span className="text-xs text-white/60 ml-1.5">4.9 · 250K+ users</span>
        </motion.div>

        {/* Loading bar */}
        <motion.div
          className="w-48 h-1 rounded-full bg-white/10 overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
        >
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-400"
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ delay: 1.0, duration: 1.2, ease: 'easeInOut' }}
          />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

// ── iOS Install Modal ─────────────────────────────────────────────────────────
function IOSInstallModal({ onClose }: { onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/70 backdrop-blur-sm px-4 pb-4"
      onClick={onClose}
    >
      <motion.div
        className="w-full max-w-[calc(100%-2rem)] md:max-w-sm rounded-2xl bg-card border border-border shadow-2xl overflow-hidden"
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        transition={{ type: 'spring', damping: 28, stiffness: 320 }}
        onClick={e => e.stopPropagation()}
      >
        <div className="h-1 bg-gradient-to-r from-blue-500 to-violet-500" />
        <div className="p-5 space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <img src="/logo192.png" alt="360JOBAi" className="h-9 w-9 rounded-xl object-contain bg-white/5 p-1 border border-border" />
              <div>
                <p className="font-bold text-sm text-foreground">Install 360JobAI</p>
                <p className="text-[11px] text-muted-foreground">iPhone & iPad</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="h-7 w-7 flex items-center justify-center rounded-full bg-muted text-muted-foreground hover:bg-muted/80"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Steps */}
          <ol className="space-y-3">
            {IOS_STEPS.map(({ step, text }) => (
              <li key={step} className="flex items-start gap-3">
                <span className="h-6 w-6 shrink-0 rounded-full bg-blue-500/15 text-blue-400 text-xs font-bold flex items-center justify-center mt-0.5 border border-blue-500/20">
                  {step}
                </span>
                <p className="text-sm text-foreground leading-snug pt-0.5">{text}</p>
              </li>
            ))}
          </ol>

          {/* Visual hint: share icon */}
          <div className="flex items-center gap-3 bg-blue-500/8 border border-blue-500/15 rounded-xl p-3">
            <div className="h-8 w-8 rounded-lg bg-blue-500/15 flex items-center justify-center shrink-0">
              <Share2 className="h-4 w-4 text-blue-400" />
            </div>
            <p className="text-xs text-blue-400 leading-snug">
              <strong>Must use Safari</strong> — the Share button is only available in Safari on iOS.
            </p>
          </div>

          <Button
            onClick={onClose}
            className="w-full h-10 text-sm bg-blue-600 hover:bg-blue-500 text-white"
          >
            Got it
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function AppLibraryPage() {
  const [showSplash, setShowSplash]         = useState(true);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [pwaInstalled, setPwaInstalled]     = useState(false);
  const [platform, setPlatform]             = useState<'android' | 'ios' | 'desktop'>('desktop');
  const [showIOSModal, setShowIOSModal]     = useState(false);
  const [releases, setReleases]             = useState<Releases>({ android: null, ios: null });
  const [releasesLoading, setReleasesLoading] = useState(true);
  const [apkDownloading, setApkDownloading] = useState(false);
  const [ipaDownloading, setIpaDownloading] = useState(false);
  const alreadyInstalled = useRef(isInstalled());

  // Fetch both platform releases in parallel
  useEffect(() => {
    const url = import.meta.env.VITE_SUPABASE_URL as string;
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
    const headers = { apikey: key };

    Promise.allSettled([
      fetch(`${url}/functions/v1/get-latest-release?platform=android`, { headers }).then(r => r.json()),
      fetch(`${url}/functions/v1/get-latest-release?platform=ios`,     { headers }).then(r => r.json()),
    ]).then(([android, ios]) => {
      setReleases({
        android: android.status === 'fulfilled' && android.value.release ? android.value.release : null,
        ios:     ios.status     === 'fulfilled' && ios.value.release     ? ios.value.release     : null,
      });
    }).finally(() => setReleasesLoading(false));
  }, []);

  // PWA install prompt
  useEffect(() => {
    if (alreadyInstalled.current) { setPwaInstalled(true); return; }
    if (isAndroid())  setPlatform('android');
    else if (isIOS()) setPlatform('ios');

    const handler = (e: Event) => { e.preventDefault(); setDeferredPrompt(e); };
    window.addEventListener('beforeinstallprompt', handler as EventListener);
    window.addEventListener('appinstalled', () => setPwaInstalled(true));
    return () => window.removeEventListener('beforeinstallprompt', handler as EventListener);
  }, []);

  // Auto-open iOS guide modal only when no IPA is available
  useEffect(() => {
    if (!showSplash && platform === 'ios' && !pwaInstalled && !releasesLoading && !releases.ios) {
      const t = setTimeout(() => setShowIOSModal(true), 600);
      return () => clearTimeout(t);
    }
  }, [showSplash, platform, pwaInstalled, releasesLoading, releases.ios]);

  const handleAndroidInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') setPwaInstalled(true);
      setDeferredPrompt(null);
    }
  };

  const handleAPKDownload = () => {
    if (!releases.android?.download_url) return;
    setApkDownloading(true);
    const a = document.createElement('a');
    a.href = releases.android.download_url;
    a.download = `360jobai-v${releases.android.version}.apk`;
    a.click();
    setTimeout(() => setApkDownloading(false), 3000);
  };

  const handleIPADownload = () => {
    if (!releases.ios?.download_url) return;
    setIpaDownloading(true);
    const a = document.createElement('a');
    a.href = releases.ios.download_url;
    a.download = `360jobai-v${releases.ios.version}.ipa`;
    a.click();
    setTimeout(() => setIpaDownloading(false), 3000);
  };

  const androidReady = platform === 'android';
  const iosReady     = platform === 'ios';

  return (
    <>
      <PageMeta
        title="Install 360JobAI App"
        description="Download the 360JobAI app for Android or iOS. AI-powered job matching, resume builder and career coaching — free."
      />

      {/* Splash */}
      <AnimatePresence>
        {showSplash && <SplashScreen onDone={() => setShowSplash(false)} />}
      </AnimatePresence>

      <AnimatePresence>
        {showIOSModal && <IOSInstallModal onClose={() => setShowIOSModal(false)} />}
      </AnimatePresence>

      <MainLayout>
        <motion.div
          className="max-w-5xl mx-auto px-4 py-8 space-y-6"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: showSplash ? 0 : 1, y: showSplash ? 24 : 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >

          {/* ── Hero card ── */}
          <div className="rounded-3xl bg-gradient-to-br from-violet-700 via-purple-700 to-violet-900 p-6 text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.1),transparent_55%)] pointer-events-none" />
            <div className="relative flex items-center gap-5">
              <div className="relative shrink-0">
                <div className="absolute inset-0 rounded-2xl bg-white/20 blur-lg scale-110" />
                <img src="/logo192.png" alt="360JOBAi"
                  className="relative h-20 w-20 rounded-2xl border border-white/20 object-contain bg-white/10 p-2 shadow-xl" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-semibold tracking-widest text-white/60 uppercase mb-1">Free · No Ads</p>
                <h1 className="text-2xl font-black tracking-tight">360JobAI</h1>
                <p className="text-xs text-white/75 mt-0.5">India's #1 AI-Powered Job Portal</p>
                <div className="flex items-center gap-1 mt-2">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-3 w-3 fill-amber-400 text-amber-400" />
                  ))}
                  <span className="text-[10px] text-white/60 ml-1">4.9 (250K+ users)</span>
                </div>
              </div>
            </div>

            {/* Stats row */}
            <div className="relative mt-5 pt-4 border-t border-white/15 flex justify-around">
              {[
                { v: '150K+', l: 'Active Jobs' },
                { v: 'Free',  l: 'Always' },
                { v: '4.9★',  l: 'Rating' },
                { v: '2 MB',  l: 'APK Size' },
              ].map(s => (
                <div key={s.l} className="text-center">
                  <p className="text-sm font-bold leading-tight">{s.v}</p>
                  <p className="text-[10px] text-white/55 leading-tight">{s.l}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ── Android install ── */}
          <motion.div
            className="rounded-2xl bg-card border border-border p-5 space-y-4"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          >
            {/* Platform badge */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-green-500/10 flex items-center justify-center">
                  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-green-500">
                    <path d="M17.523 15.341a.5.5 0 0 0 .477-.341l.824-2.5a.5.5 0 0 0-.476-.659H5.65a.5.5 0 0 0-.476.659l.824 2.5a.5.5 0 0 0 .477.341h11.05zm-11.37 1.5a.5.5 0 0 0-.48.648l.476 1.5A.5.5 0 0 0 6.63 19.5h.5A1.5 1.5 0 0 0 8.63 18v-1.159H6.153zm10.694 0H14.37V18a1.5 1.5 0 0 0 1.5 1.5h.5a.5.5 0 0 0 .48-.352l.477-1.5a.5.5 0 0 0-.48-.648zM4.5 11a.5.5 0 0 0-.5.5v2a.5.5 0 0 0 .5.5h.5a.5.5 0 0 0 .5-.5v-2a.5.5 0 0 0-.5-.5H4.5zm15 0a.5.5 0 0 0-.5.5v2a.5.5 0 0 0 .5.5h.5a.5.5 0 0 0 .5-.5v-2a.5.5 0 0 0-.5-.5h-.5zM8 4.599l-.966-1.676a.25.25 0 0 0-.433.25L7.5 4.86A7.474 7.474 0 0 0 4.563 9.5h14.875A7.474 7.474 0 0 0 16.5 4.86l.9-1.687a.25.25 0 0 0-.434-.25L16 4.6A7.465 7.465 0 0 0 12 3.5c-1.44 0-2.787.407-3.934 1.113l-.066-.014zM10 7.5a.5.5 0 1 1-1 0 .5.5 0 0 1 1 0zm5 0a.5.5 0 1 1-1 0 .5.5 0 0 1 1 0z"/>
                  </svg>
                </div>
                <div>
                  <p className="font-bold text-sm">Android</p>
                  {releasesLoading ? (
                    <div className="h-3 w-20 bg-muted animate-pulse rounded mt-0.5" />
                  ) : releases.android ? (
                    <p className="text-[11px] text-muted-foreground">
                      v{releases.android.version} · {fmtBytes(releases.android.file_size_bytes)} · {releases.android.downloads.toLocaleString()} installs
                    </p>
                  ) : (
                    <p className="text-[11px] text-muted-foreground">Direct APK</p>
                  )}
                </div>
              </div>
              {androidReady && (
                <Badge className="bg-green-500/15 text-green-400 border-green-500/20 text-[10px]">Your Device</Badge>
              )}
            </div>

            {/* Release notes */}
            {releases.android?.release_notes && (
              <p className="text-[11px] text-muted-foreground bg-muted/30 rounded-xl px-3 py-2 leading-relaxed">
                {releases.android.release_notes}
              </p>
            )}

            {/* Buttons */}
            <div className="space-y-2.5">
              {pwaInstalled ? (
                <div className="flex items-center gap-2 text-green-500 text-sm font-medium py-1">
                  <CheckCircle2 className="h-4 w-4" /> App already installed on your device
                </div>
              ) : releasesLoading ? (
                <div className="h-11 bg-muted animate-pulse rounded-xl" />
              ) : releases.android ? (
                <Button
                  onClick={handleAPKDownload}
                  disabled={apkDownloading}
                  className="w-full h-11 text-sm font-semibold gap-2 bg-green-600 hover:bg-green-500 text-white rounded-xl"
                >
                  <ArrowDownToLine className="h-4 w-4" />
                  {apkDownloading ? 'Downloading…' : `Download APK v${releases.android.version}`}
                </Button>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-2">No release available yet</p>
              )}

              {/* PWA install — only show if browser supports it */}
              {deferredPrompt && !pwaInstalled && (
                <Button
                  variant="outline"
                  className="w-full h-11 text-sm gap-2 rounded-xl"
                  onClick={handleAndroidInstall}
                >
                  <ArrowDownToLine className="h-4 w-4" />
                  Install App (PWA)
                </Button>
              )}
            </div>

            {/* APK install note */}
            {!pwaInstalled && releases.android && (
              <div className="rounded-xl bg-amber-500/8 border border-amber-500/15 px-3 py-2.5 text-[11px] text-amber-400 leading-snug">
                After downloading, tap the APK file to install. If prompted, allow <strong>Install unknown apps</strong> once for your browser — no other permissions needed.
              </div>
            )}
          </motion.div>

          {/* ── iOS install ── */}
          <motion.div
            className="rounded-2xl bg-card border border-border p-5 space-y-4"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-blue-500">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98l-.09.06c-.22.15-2.19 1.28-2.17 3.81.03 3.02 2.65 4.03 2.68 4.04l-.06.23zM13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                  </svg>
                </div>
                <div>
                  <p className="font-bold text-sm">iPhone / iPad</p>
                  {releasesLoading ? (
                    <div className="h-3 w-24 bg-muted animate-pulse rounded mt-0.5" />
                  ) : releases.ios ? (
                    <p className="text-[11px] text-muted-foreground">
                      v{releases.ios.version} · IPA · {releases.ios.downloads.toLocaleString()} installs
                    </p>
                  ) : (
                    <p className="text-[11px] text-muted-foreground">Install via Safari</p>
                  )}
                </div>
              </div>
              {iosReady && (
                <Badge className="bg-blue-500/15 text-blue-400 border-blue-500/20 text-[10px]">Your Device</Badge>
              )}
            </div>

            {/* Release notes for iOS */}
            {releases.ios?.release_notes && (
              <p className="text-[11px] text-muted-foreground bg-muted/30 rounded-xl px-3 py-2 leading-relaxed">
                {releases.ios.release_notes}
              </p>
            )}

            {/* Buttons */}
            <div className="space-y-2.5">
              {pwaInstalled && iosReady ? (
                <div className="flex items-center gap-2 text-green-500 text-sm font-medium">
                  <CheckCircle2 className="h-4 w-4" /> App installed on your device
                </div>
              ) : releasesLoading ? (
                <div className="h-11 bg-muted animate-pulse rounded-xl" />
              ) : releases.ios ? (
                /* ── Primary: direct IPA download ── */
                <Button
                  onClick={handleIPADownload}
                  disabled={ipaDownloading}
                  className="w-full h-11 text-sm font-semibold gap-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl"
                >
                  <ArrowDownToLine className="h-4 w-4" />
                  {ipaDownloading ? 'Downloading…' : `Download iOS App v${releases.ios.version}`}
                </Button>
              ) : (
                /* ── Fallback: PWA Safari guide ── */
                <Button
                  onClick={() => setShowIOSModal(true)}
                  className="w-full h-11 text-sm font-semibold gap-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl"
                >
                  <Share2 className="h-4 w-4" />
                  Install on iPhone / iPad
                </Button>
              )}

              {/* Always show Safari guide as secondary option */}
              {!pwaInstalled && (
                <Button
                  variant="outline"
                  onClick={() => setShowIOSModal(true)}
                  className="w-full h-10 text-xs gap-2 rounded-xl text-muted-foreground"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  Or install via Safari (PWA)
                </Button>
              )}
            </div>

            {/* IPA sideload note */}
            {releases.ios && (
              <div className="rounded-xl bg-blue-500/8 border border-blue-500/15 px-3 py-2.5 text-[11px] text-blue-400 leading-snug">
                Open the IPA with <strong>AltStore</strong>, <strong>Sideloadly</strong>, or <strong>Apple Configurator 2</strong> to install on your device. No jailbreak required.
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              {[
                { icon: Zap,    text: 'Full-screen, no browser bar' },
                { icon: Bell,   text: 'Push notifications' },
                { icon: Shield, text: 'No App Store needed' },
                { icon: Wifi,   text: 'Works offline' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2 text-[11px] text-muted-foreground">
                  <Icon className="h-3 w-3 text-primary shrink-0" />{text}
                </div>
              ))}
            </div>
          </motion.div>

          {/* ── Features ── */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.28 }}
          >
            <h2 className="text-sm font-bold mb-3 text-foreground">Everything in one app</h2>
            <div className="grid grid-cols-2 gap-2.5">
              {FEATURES.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="rounded-xl bg-card border border-border p-3.5 space-y-1.5">
                  <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Icon className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <p className="font-semibold text-xs text-foreground">{title}</p>
                  <p className="text-[10px] text-muted-foreground leading-snug">{desc}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* ── Bottom CTA strip ── */}
          <motion.div
            className="rounded-2xl bg-gradient-to-r from-violet-600/20 to-purple-600/20 border border-violet-500/20 p-4 flex items-center justify-between gap-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}
          >
            <div>
              <p className="text-sm font-bold text-foreground">Ready to get hired?</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Join 250,000+ professionals</p>
            </div>
            <Button
              onClick={() => {
                if (platform === 'ios') {
                  if (releases.ios) handleIPADownload();
                  else setShowIOSModal(true);
                } else if (releases.android) {
                  handleAPKDownload();
                }
              }}
              className="shrink-0 h-9 text-xs font-semibold gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl"
            >
              <ArrowDownToLine className="h-3.5 w-3.5" />
              Install Free
            </Button>
          </motion.div>

        </motion.div>
      </MainLayout>
    </>
  );
}


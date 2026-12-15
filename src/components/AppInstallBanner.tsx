/**
 * AppInstallBanner
 *
 * Shows a polished bottom-sheet install prompt:
 *  • Android Chrome  — captures `beforeinstallprompt`, triggers native A2HS dialog
 *  • iOS Safari      — shows a manual "Share → Add to Home Screen" guide
 *
 * Dismissed state is persisted in localStorage so it only shows once per 30 days.
 */

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, Smartphone, Share, MoreVertical, Star, Zap, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

// ── Platform detection helpers ───────────────────────────────────────────────
function isIOS(): boolean {
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}
function isAndroid(): boolean {
  return /android/i.test(navigator.userAgent);
}
function isInStandaloneMode(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true
  );
}

const DISMISS_KEY  = '360jobai_install_dismissed';
const DISMISS_DAYS = 30;

function wasDismissedRecently(): boolean {
  try {
    const raw = localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    const ts = parseInt(raw, 10);
    return Date.now() - ts < DISMISS_DAYS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

function markDismissed() {
  try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch { /* noop */ }
}

// ── iOS manual guide modal ───────────────────────────────────────────────────
function IOSGuide({ onClose }: { onClose: () => void }) {
  return (
    <motion.div
      className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/60 backdrop-blur-sm p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="w-full max-w-sm rounded-2xl bg-card border border-border shadow-2xl overflow-hidden"
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 80, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <div className="flex items-center gap-3">
            <img src="/logo192.png" alt="360JobAI" className="h-10 w-10 rounded-xl object-contain bg-primary/10 p-1" />
            <div>
              <p className="font-bold text-sm text-foreground">Install 360JobAI</p>
              <p className="text-xs text-muted-foreground">Add to your Home Screen</p>
            </div>
          </div>
          <button onClick={onClose} className="h-7 w-7 flex items-center justify-center rounded-full bg-muted hover:bg-muted/80 transition-colors">
            <X className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </div>

        <div className="px-5 pb-5 space-y-3">
          {/* Steps */}
          {[
            { icon: Share,       step: 1, text: 'Tap the Share button in Safari\'s toolbar' },
            { icon: MoreVertical, step: 2, text: 'Scroll down and tap "Add to Home Screen"' },
            { icon: Smartphone,  step: 3, text: 'Tap "Add" — the app icon appears on your home screen' },
          ].map(({ icon: Icon, step, text }) => (
            <div key={step} className="flex items-start gap-3">
              <div className="h-7 w-7 shrink-0 rounded-full bg-primary/10 flex items-center justify-center mt-0.5">
                <span className="text-xs font-bold text-primary">{step}</span>
              </div>
              <p className="text-sm text-foreground leading-snug pt-1">{text}</p>
            </div>
          ))}

          {/* Arrow pointing down toward Safari share bar */}
          <div className="flex justify-center pt-1">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted rounded-full px-3 py-1.5">
              <Share className="h-3 w-3" />
              <span>Look for the share icon at the bottom of Safari</span>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── Main banner ──────────────────────────────────────────────────────────────
export default function AppInstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showBanner, setShowBanner]         = useState(false);
  const [showIOSGuide, setShowIOSGuide]     = useState(false);
  const [platform, setPlatform]             = useState<'android' | 'ios' | null>(null);

  useEffect(() => {
    // Don't show if already installed as PWA
    if (isInStandaloneMode()) return;
    // Don't show if dismissed recently
    if (wasDismissedRecently()) return;

    if (isAndroid()) {
      // Android: wait for browser's deferred install prompt
      const handler = (e: Event) => {
        e.preventDefault();
        setDeferredPrompt(e);
        setPlatform('android');
        // Small delay so page renders first
        setTimeout(() => setShowBanner(true), 3000);
      };
      window.addEventListener('beforeinstallprompt', handler as EventListener);
      return () => window.removeEventListener('beforeinstallprompt', handler as EventListener);
    } else if (isIOS()) {
      setPlatform('ios');
      // iOS: show after 5s if user hasn't dismissed
      const tid = setTimeout(() => setShowBanner(true), 5000);
      return () => clearTimeout(tid);
    }
  }, []);

  const dismiss = () => {
    markDismissed();
    setShowBanner(false);
    setShowIOSGuide(false);
  };

  const handleInstall = async () => {
    if (platform === 'android' && deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setShowBanner(false);
        markDismissed();
      }
      setDeferredPrompt(null);
    } else if (platform === 'ios') {
      setShowBanner(false);
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      {/* ── Bottom sheet banner ── */}
      <AnimatePresence>
        {showBanner && (
          <motion.div
            className="fixed bottom-0 left-0 right-0 z-[9998] px-3 pb-4 pointer-events-none"
            initial={{ y: 120, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 120, opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
          >
            <div className="pointer-events-auto max-w-md mx-auto rounded-2xl bg-card border border-border shadow-2xl overflow-hidden">
              {/* Purple accent bar */}
              <div className="h-1 w-full bg-gradient-to-r from-violet-600 to-purple-500" />

              <div className="px-4 py-4">
                <div className="flex items-start gap-3">
                  {/* App icon */}
                  <img
                    src="/logo192.png"
                    alt="360JobAI"
                    className="h-14 w-14 shrink-0 rounded-2xl object-contain border border-border bg-primary/5 p-1"
                  />

                  {/* Text */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-sm text-foreground">Install 360JobAI</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {platform === 'ios' ? 'Add to Home Screen for instant access' : 'Install the app for a faster experience'}
                        </p>
                      </div>
                      <button
                        onClick={dismiss}
                        className="shrink-0 h-6 w-6 flex items-center justify-center rounded-full bg-muted hover:bg-muted/80 transition-colors mt-0.5"
                        aria-label="Dismiss"
                      >
                        <X className="h-3 w-3 text-muted-foreground" />
                      </button>
                    </div>

                    {/* Feature pills */}
                    <div className="flex gap-1.5 mt-2 flex-wrap">
                      {[
                        { icon: Zap,  label: 'Fast' },
                        { icon: Bell, label: 'Job Alerts' },
                        { icon: Star, label: 'Free' },
                      ].map(({ icon: Icon, label }) => (
                        <span key={label} className="flex items-center gap-1 text-[10px] text-muted-foreground bg-muted rounded-full px-2 py-0.5">
                          <Icon className="h-2.5 w-2.5" />{label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 mt-3">
                  <Button
                    onClick={handleInstall}
                    size="sm"
                    className="flex-1 h-9 text-xs font-semibold gap-1.5 bg-primary hover:bg-primary/90"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {platform === 'ios' ? 'Add to Home Screen' : 'Install App'}
                  </Button>
                  <Link to="/app-library" onClick={dismiss}>
                    <Button variant="outline" size="sm" className="h-9 text-xs px-3 whitespace-nowrap">
                      More options
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── iOS step-by-step guide modal ── */}
      <AnimatePresence>
        {showIOSGuide && <IOSGuide onClose={dismiss} />}
      </AnimatePresence>
    </>
  );
}

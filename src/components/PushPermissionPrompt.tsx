import React, { useCallback, useEffect, useState } from 'react';
import { Bell, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { requestOneSignalPermission, oneSignalOptIn } from '@/lib/oneSignal';
import { toast } from 'sonner';

const DISMISSED_KEY = 'push_prompt_dismissed_v2';
// Show 30 s after login — gives the page time to fully settle after sign-up redirect
const SHOW_DELAY_MS = 30_000;

/**
 * One-time floating banner powered by OneSignal.
 * Appears 30 s after login for users who haven't granted push permission yet.
 */
export default function PushPermissionPrompt() {
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (typeof window === 'undefined') return;
    if (!('Notification' in window)) return;
    if (Notification.permission !== 'default') return;
    if (localStorage.getItem(DISMISSED_KEY)) return;

    const t = setTimeout(() => setVisible(true), SHOW_DELAY_MS);
    return () => clearTimeout(t);
  }, [user?.id]);

  const dismiss = useCallback((permanent: boolean) => {
    setVisible(false);
    if (permanent) localStorage.setItem(DISMISSED_KEY, '1');
  }, []);

  const handleEnable = useCallback(async () => {
    setLoading(true);
    try {
      const granted = await requestOneSignalPermission();
      if (granted) {
        oneSignalOptIn();
        toast.success('Job alerts enabled — you\'ll be notified the moment new jobs are posted!');
        dismiss(true);
      } else {
        if (typeof Notification !== 'undefined' && Notification.permission === 'denied') {
          toast.error('Notifications blocked. Please enable them in your browser settings.');
          dismiss(true);
        } else {
          toast.error('Could not enable notifications on this device. Try again later.');
        }
      }
    } catch {
      toast.error('Something went wrong enabling notifications.');
    } finally {
      setLoading(false);
    }
  }, [dismiss]);

  if (!visible) return null;

  return (
    <div
      className="fixed z-50 bottom-20 md:bottom-6 left-0 right-0 flex justify-center px-4 pointer-events-none"
      aria-live="polite"
    >
      <div className="pointer-events-auto w-full max-w-md flex items-start gap-3 rounded-2xl border border-border bg-background/95 backdrop-blur-md shadow-2xl shadow-black/20 p-4 animate-in slide-in-from-bottom-4 duration-300">
        <div className="shrink-0 h-10 w-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mt-0.5">
          <Bell className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground leading-snug">
            Get instant job alerts
          </p>
          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
            We'll notify you the moment a new job is posted — even when the app is closed.
          </p>
          <div className="flex gap-2 mt-3">
            <Button size="sm" className="h-8 text-xs flex-1 sm:flex-none" onClick={handleEnable} disabled={loading}>
              {loading ? 'Enabling…' : 'Enable Alerts'}
            </Button>
            <Button size="sm" variant="ghost" className="h-8 text-xs text-muted-foreground" onClick={() => dismiss(true)} disabled={loading}>
              Not now
            </Button>
          </div>
        </div>
        <button
          onClick={() => dismiss(true)}
          className="shrink-0 p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          aria-label="Dismiss"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

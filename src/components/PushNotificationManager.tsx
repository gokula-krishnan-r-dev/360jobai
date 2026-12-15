/**
 * PushNotificationManager — OneSignal-powered push notification controls.
 * Replaces the previous Firebase Messaging stubs with real OneSignal calls.
 */
import React, { useEffect, useState } from 'react';
import { Bell, BellOff, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { requestOneSignalPermission, getOneSignalPermission, oneSignalOptIn, oneSignalOptOut } from '@/lib/oneSignal';

type PushStatus = 'idle' | 'loading' | 'enabled' | 'disabled' | 'unsupported';

function getInitialStatus(): PushStatus {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  if (Notification.permission === 'granted') return 'enabled';
  if (Notification.permission === 'denied') return 'disabled';
  return 'idle';
}

/**
 * Reusable enable/disable push notifications button.
 * Works on Android Chrome/Firefox, desktop browsers, and iOS 16.4+ (installed PWA).
 */
export function PushNotificationButton({ className }: { className?: string }) {
  const [status, setStatus] = useState<PushStatus>(getInitialStatus);

  useEffect(() => {
    // Sync with OneSignal's actual permission state once the SDK resolves
    const id = setTimeout(() => {
      if (status === 'idle' || status === 'enabled') {
        setStatus(getOneSignalPermission() ? 'enabled' : getInitialStatus());
      }
    }, 1500);
    return () => clearTimeout(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleEnable = async () => {
    setStatus('loading');
    const granted = await requestOneSignalPermission();
    if (granted) {
      oneSignalOptIn();
      setStatus('enabled');
      toast.success('Push notifications enabled — we\'ll alert you about new jobs and updates.');
    } else {
      setStatus(Notification.permission === 'denied' ? 'disabled' : 'idle');
      toast.error('Notification permission denied. Enable it in browser settings to receive alerts.');
    }
  };

  const handleDisable = () => {
    oneSignalOptOut();
    setStatus('idle');
    toast.success('Push notifications turned off.');
  };

  if (status === 'unsupported') {
    return (
      <div className={className}>
        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <BellOff className="h-3.5 w-3.5" />
          Push not supported
        </span>
      </div>
    );
  }

  if (status === 'enabled') {
    return (
      <Button variant="outline" size="sm" onClick={handleDisable} className={className}>
        <BellOff className="mr-2 h-4 w-4" />
        Disable alerts
      </Button>
    );
  }

  return (
    <Button
      variant="default"
      size="sm"
      onClick={handleEnable}
      disabled={status === 'loading' || status === 'disabled'}
      className={className}
    >
      {status === 'loading' ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Bell className="mr-2 h-4 w-4" />
      )}
      {status === 'loading' ? 'Enabling...' : status === 'disabled' ? 'Enable blocked' : 'Get job alerts'}
    </Button>
  );
}

/**
 * Small inline prompt used in banners/hero sections.
 */
export function PushNotificationPrompt({ className }: { className?: string }) {
  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission !== 'default') {
    return null;
  }
  return (
    <div className={`flex items-center gap-3 rounded-lg border bg-card p-3 text-sm ${className}`}>
      <Bell className="h-5 w-5 text-primary shrink-0" />
      <span className="flex-1">Stay ahead — get instant alerts for new jobs and freelance projects.</span>
      <PushNotificationButton />
    </div>
  );
}

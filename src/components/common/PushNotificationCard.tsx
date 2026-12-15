import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bell, BellOff, BellRing, Loader2, Send } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { getPushSupport, subscribeToPushNotifications, unsubscribeFromPushNotifications } from '@/lib/pushNotifications';
import { supabase } from '@/db/supabase';
import { toast } from 'sonner';

export function PushNotificationCard() {
  const { user } = useAuth();
  const [support, setSupport] = useState<{ supported: boolean; permission: string }>({ supported: false, permission: 'default' });
  const [loading, setLoading] = useState(true);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    // Check permission status
    const checkSupport = async () => {
      const info = getPushSupport();
      setSupport(info);
      setLoading(false);
    };
    checkSupport();
    
    // In case permission changes outside
    if ('permissions' in navigator) {
      navigator.permissions.query({ name: 'notifications' }).then((status) => {
        status.onchange = () => {
          setSupport(getPushSupport());
        };
      });
    }
  }, []);

  const handleSubscribe = async () => {
    setLoading(true);
    try {
      const success = await subscribeToPushNotifications(user?.id);
      if (success) {
        toast.success('Push notifications enabled!');
        setSupport(getPushSupport());
      } else {
        if (Notification.permission === 'denied') {
          toast.error('Notifications are blocked. Please enable them in your browser settings.');
        } else {
          toast.error('Failed to enable notifications.');
        }
      }
    } finally {
      setLoading(false);
      setSupport(getPushSupport());
    }
  };

  const handleUnsubscribe = async () => {
    setLoading(true);
    try {
      await unsubscribeFromPushNotifications();
      toast.success('Push notifications disabled.');
    } finally {
      setLoading(false);
      setSupport(getPushSupport());
    }
  };

  const handleTestPush = async () => {
    if (!user) return;
    setTesting(true);
    try {
      const { error } = await supabase.functions.invoke('push-notify', {
        body: {
          title: '🔔 360JobAI Test Alert',
          body: 'Push notifications are working! You\'ll be notified instantly when new jobs are posted.',
          url: '/jobs',
          user_id: user.id,
        },
      });
      if (error) throw error;
      toast.success('Test push sent — check your browser notifications!');
    } catch (err) {
      console.error('Test push failed:', err);
      toast.error('Could not send test notification. Make sure VAPID keys are configured.');
    } finally {
      setTesting(false);
    }
  };

  if (!support.supported || support.permission === 'denied') {
    return null; // Don't show if unsupported or already explicitly denied
  }

  if (support.permission === 'granted') {
    return (
      <Card className="border-success/30 bg-success/5 shadow-none mb-6">
        <CardContent className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-success/10 flex items-center justify-center shrink-0">
              <BellRing className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Notifications Active</p>
              <p className="text-xs text-muted-foreground mt-0.5">You will receive alerts for jobs and interviews.</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
            <Button variant="outline" size="sm" onClick={handleTestPush} disabled={testing || loading} className="flex-1 sm:flex-none h-8 text-xs">
              {testing ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Send className="h-3 w-3 mr-1" />}
              Test Push
            </Button>
            <Button variant="outline" size="sm" onClick={handleUnsubscribe} disabled={testing || loading} className="flex-1 sm:flex-none h-8 text-xs">
              {loading ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <BellOff className="h-3 w-3 mr-1" />}
              Disable
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-primary/20 bg-primary/5 shadow-none mb-6">
      <CardContent className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <Bell className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">Turn on Push Notifications</p>
            <p className="text-xs text-muted-foreground mt-0.5">Get instant alerts for interview requests and perfect job matches.</p>
          </div>
        </div>
        <Button size="sm" onClick={handleSubscribe} disabled={loading} className="shrink-0 w-full sm:w-auto h-8 text-xs">
          {loading && <Loader2 className="h-3 w-3 animate-spin mr-1" />}
          Enable Notifications
        </Button>
      </CardContent>
    </Card>
  );
}

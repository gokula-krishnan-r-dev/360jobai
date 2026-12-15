// @refresh reset
import { useEffect, useCallback, useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/db/supabase';
import { useRealtimeChannel } from '@/hooks/useRealtimeChannel';
import type { NotificationPreferences } from '@/types/types';

export interface AppNotification {
  id: string;
  type: string;
  title: string;
  message: string;
  link: string | null;
  read: boolean;
  created_at: string;
}

const FETCH_LIMIT = 25;

const DEFAULT_PREFS: NotificationPreferences = {
  job_match: true, bid_status: true, application_status: true,
  new_message: true, interview: true, follower: true,
};

export function useNotifications(
  userId: string | undefined,
  preferences?: NotificationPreferences | null,
) {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const prefs: NotificationPreferences = preferences
    ? { ...DEFAULT_PREFS, ...preferences }
    : DEFAULT_PREFS;

  /** Returns true if this notification type is enabled in user preferences */
  const isEnabled = (type: string) => {
    const key = type as keyof NotificationPreferences;
    return key in prefs ? prefs[key] : true;
  };

  const fetchNotifications = useCallback(async () => {
    if (!userId) { setNotifications([]); setUnreadCount(0); return; }
    setLoading(true);
    try {
      const { data } = await supabase
        .from('notifications')
        .select('id, type, title, message, link, read, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(FETCH_LIMIT);
      const list = (data ?? []) as AppNotification[];
      setNotifications(list);
      // Unread count only counts enabled types
      setUnreadCount(list.filter(n => !n.read && isEnabled(n.type)).length);
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, JSON.stringify(prefs)]);

  // Initial fetch
  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  // Realtime subscription — listen for new inserts to this user's notifications
  // and show a push-style toast for each enabled type
  useRealtimeChannel(
    userId ? `notifications:${userId}` : 'notifications-disabled',
    userId ? [
      {
        event: 'INSERT',
        table: 'notifications',
        filter: `user_id=eq.${userId}`,
        callback: (payload) => {
          const newN = payload.new as AppNotification;
          setNotifications(prev => [newN, ...prev].slice(0, FETCH_LIMIT));
          if (isEnabled(newN.type)) {
            setUnreadCount(prev => prev + 1);
            toast(newN.title, {
              description: newN.message || undefined,
              duration: 6000,
              action: newN.link
                ? { label: 'View', onClick: () => { window.location.href = newN.link as string; } }
                : undefined,
            });
          }
        },
      },
    ] : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [userId, JSON.stringify(prefs)],
  );

  const markAsRead = useCallback(async (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    setUnreadCount(prev => Math.max(0, prev - 1));
    await supabase.from('notifications').update({ read: true }).eq('id', id);
  }, []);

  const markAllRead = useCallback(async () => {
    if (!userId) return;
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    setUnreadCount(0);
    await supabase.from('notifications').update({ read: true }).eq('user_id', userId).eq('read', false);
  }, [userId]);

  return { notifications, unreadCount, loading, markAsRead, markAllRead, refetch: fetchNotifications };
}

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Bell, CheckCheck, AlertCircle, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscription } from '@/hooks/useSubscription';
import { getRmsNotifications, markRmsNotificationRead } from '@/lib/rentmyskill';
import type { RmsNotification } from '@/lib/rentmyskill';
import { cn } from '@/lib/utils';

const TYPE_COLOR: Record<string, string> = {
  enquiry:  'bg-primary/10 text-primary border-primary/30',
  booking:  'bg-info/10 text-info border-info/30',
  review:   'bg-yellow-400/10 text-yellow-400 border-yellow-400/30',
  system:   'bg-muted text-muted-foreground',
};

export default function RentMySkillNotifications() {
  const { profile } = useAuth();
  const { sub } = useSubscription();

  const [notifications, setNotifications] = useState<RmsNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const hasAccess = !!sub;

  const load = () => {
    getRmsNotifications()
      .then(setNotifications)
      .catch(() => toast.error('Failed to load notifications'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const markAllRead = async () => {
    const unread = notifications.filter(n => !n.is_read);
    await Promise.all(unread.map(n => markRmsNotificationRead(n.id)));
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    toast.success('All notifications marked as read');
  };

  const markRead = async (id: string) => {
    await markRmsNotificationRead(id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="border-2 border-primary/30 bg-primary/5 max-w-md w-full">
          <CardContent className="p-8 text-center">
            <Lock className="h-10 w-10 text-primary mx-auto mb-4" />
            <p className="font-semibold mb-4">Subscription required.</p>
            <Link to="/pricing"><Button>View Plans</Button></Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-16">
      <div className="border-b border-border bg-card/40 py-8">
        <div className="container mx-auto px-4 max-w-3xl flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" /> RentMySkill Notifications
              {unreadCount > 0 && (
                <Badge className="bg-primary text-primary-foreground text-xs">{unreadCount}</Badge>
              )}
            </h1>
          </div>
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" className="gap-2" onClick={markAllRead}>
              <CheckCheck className="h-4 w-4" /> Mark all read
            </Button>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-3xl py-8">
        {loading ? (
          <div className="space-y-3">{[1,2,3,4].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-24">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-40" />
            <p className="font-semibold mb-2">No notifications yet</p>
            <p className="text-sm text-muted-foreground">You'll be notified about enquiries, bookings and reviews.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map(n => (
              <div
                key={n.id}
                onClick={() => !n.is_read && markRead(n.id)}
                className={cn(
                  'border rounded-xl p-4 cursor-pointer transition-all',
                  n.is_read
                    ? 'border-border bg-card/40 opacity-70'
                    : 'border-primary/30 bg-primary/5 hover:border-primary/50'
                )}
              >
                <div className="flex items-start gap-3">
                  <div className={cn('h-2 w-2 rounded-full mt-2 shrink-0', n.is_read ? 'bg-muted-foreground/30' : 'bg-primary')} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                      <p className={cn('font-semibold text-sm', !n.is_read && 'text-foreground')}>{n.title}</p>
                      <Badge
                        className={`text-[10px] shrink-0 ${TYPE_COLOR[n.type] ?? TYPE_COLOR.system}`}
                        variant="outline"
                      >
                        {n.type}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{n.body}</p>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">{new Date(n.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

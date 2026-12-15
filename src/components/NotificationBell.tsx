// @refresh reset
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, BriefcaseBusiness, Trophy, Info, Loader2, Sparkles, Settings2, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover, PopoverContent, PopoverTrigger,
} from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { AppNotification } from '@/hooks/useNotifications';
import { useNotifications } from '@/hooks/useNotifications';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

interface Props {
  userId: string | undefined;
  /** compact = no label, just icon — for navbar use */
  compact?: boolean;
  /** When provided by a parent that already owns useNotifications, skip the internal call */
  externalData?: {
    notifications: AppNotification[];
    unreadCount: number;
    loading: boolean;
    markAsRead: (id: string) => void;
    markAllRead: () => void;
  };
}

function typeIcon(type: string) {
  if (type === 'application_status') return <BriefcaseBusiness className="h-3.5 w-3.5 text-primary shrink-0" />;
  if (type === 'bid_status')         return <Trophy className="h-3.5 w-3.5 text-warning shrink-0" />;
  if (type === 'job_match')          return <Sparkles className="h-3.5 w-3.5 text-success shrink-0" />;
  if (type === 'new_job')            return <BookOpen className="h-3.5 w-3.5 text-success shrink-0" />;
  return <Info className="h-3.5 w-3.5 text-muted-foreground shrink-0" />;
}

function typeColor(type: string) {
  if (type === 'bid_status')  return 'bg-warning/10';
  if (type === 'job_match')   return 'bg-success/10';
  if (type === 'new_job')     return 'bg-success/10';
  return 'bg-muted';
}

function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function NotificationItem({ n, onRead }: { n: AppNotification; onRead: (id: string) => void }) {
  const navigate = useNavigate();
  const handleClick = () => {
    if (!n.read) onRead(n.id);
    if (n.link) navigate(n.link);
  };
  return (
    <button
      onClick={handleClick}
      className={cn(
        'w-full text-left flex items-start gap-2.5 px-3 py-2.5 hover:bg-muted/60 transition-colors',
        !n.read && 'bg-primary/5'
      )}
    >
      <div className={cn('mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full', typeColor(n.type))}>
        {typeIcon(n.type)}
      </div>
      <div className="flex-1 min-w-0 space-y-0.5">
        <p className={cn('text-xs font-medium leading-snug text-balance', !n.read && 'text-foreground', n.read && 'text-muted-foreground')}>
          {n.title}
        </p>
        {n.message && (
          <p className="text-[11px] text-muted-foreground leading-snug text-pretty line-clamp-2">{n.message}</p>
        )}
        <p className="text-[10px] text-muted-foreground/70 tabular-nums">{relativeTime(n.created_at)}</p>
      </div>
      {!n.read && (
        <span className="mt-1.5 h-2 w-2 rounded-full bg-primary shrink-0" />
      )}
    </button>
  );
}

export default function NotificationBell({ userId, compact = true, externalData }: Props) {
  const { profile } = useAuth();
  // Use data passed from parent (Navbar) when available to avoid a duplicate DB query.
  // Fall back to own hook call when rendered standalone (e.g. mobile menu, tests).
  const internal = useNotifications(
    externalData ? undefined : userId,
    externalData ? null : (profile?.notification_preferences ?? null),
  );
  const { notifications, unreadCount, loading, markAsRead, markAllRead } =
    externalData ?? internal;
  const navigate = useNavigate();
  const [open, setOpen] = React.useState(false);

  if (!userId) return null;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="relative text-muted-foreground hover:text-primary px-2 shrink-0"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground px-1 leading-none animate-pulse">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
          {!compact && <span className="ml-1.5 text-sm sr-only md:not-sr-only">Alerts</span>}
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-80 p-0 shadow-lg max-w-[calc(100vw-2rem)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold">Notifications</span>
            {unreadCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground px-1">
                {unreadCount}
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs gap-1 text-muted-foreground hover:text-primary"
              onClick={markAllRead}
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark all read
            </Button>
          )}
        </div>

        {/* Body */}
        {loading ? (
          <div className="flex items-center justify-center py-8 gap-2 text-muted-foreground text-xs">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading…
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 gap-2 text-center px-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <Bell className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium">No notifications yet</p>
            <p className="text-xs text-muted-foreground text-pretty">
              You'll get notified when your application status changes, a bid is awarded, or a new job matches your alert.
            </p>
          </div>
        ) : (
          <ScrollArea className="max-h-[360px]">
            <div className="divide-y divide-border">
              {notifications.map(n => (
                <NotificationItem
                  key={n.id}
                  n={n}
                  onRead={(id) => { markAsRead(id); }}
                />
              ))}
            </div>
          </ScrollArea>
        )}

        {/* Footer */}
        {notifications.length > 0 && (
          <div className="border-t border-border px-3 py-2 flex items-center justify-between gap-2">
            <p className="text-[11px] text-muted-foreground">
              Showing last {notifications.length} notification{notifications.length !== 1 ? 's' : ''}
            </p>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-[11px] gap-1 text-muted-foreground hover:text-primary"
              onClick={() => { setOpen(false); navigate('/notification-preferences'); }}
            >
              <Settings2 className="h-3 w-3" />
              Preferences
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

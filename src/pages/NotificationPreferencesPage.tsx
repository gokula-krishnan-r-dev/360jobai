import PageMeta from '@/components/common/PageMeta';
import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import {
  Sparkles, Trophy, BriefcaseBusiness, MessageSquare,
  CalendarCheck, Users, Bell, Save, Loader2,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { updateProfile } from '@/lib/api';
import type { NotificationPreferences } from '@/types/types';

const DEFAULT_PREFS: NotificationPreferences = {
  job_match:          true,
  bid_status:         true,
  application_status: true,
  new_message:        true,
  interview:          true,
  follower:           true,
};

interface PrefItem {
  key: keyof NotificationPreferences;
  label: string;
  description: string;
  icon: React.ReactNode;
  badge?: string;
  badgeVariant?: 'default' | 'secondary' | 'outline';
}

const PREF_ITEMS: PrefItem[] = [
  {
    key: 'job_match',
    label: 'New Job Matches',
    description: 'Get notified when a new job matches your saved job alert keywords or category.',
    icon: <Sparkles className="h-5 w-5 text-success" />,
    badge: 'Recommended',
    badgeVariant: 'default',
  },
  {
    key: 'bid_status',
    label: 'Bid Status Updates',
    description: 'Receive updates when your freelance bid is awarded or not selected.',
    icon: <Trophy className="h-5 w-5 text-warning" />,
    badge: 'Real-time',
    badgeVariant: 'secondary',
  },
  {
    key: 'application_status',
    label: 'Application Status',
    description: 'Be notified when an employer shortlists or updates your job application.',
    icon: <BriefcaseBusiness className="h-5 w-5 text-primary" />,
    badge: 'Recommended',
    badgeVariant: 'default',
  },
  {
    key: 'new_message',
    label: 'New Messages',
    description: 'Get alerted when you receive a new message in your inbox.',
    icon: <MessageSquare className="h-5 w-5 text-primary" />,
  },
  {
    key: 'interview',
    label: 'Interview Invitations',
    description: 'Receive notifications for interview slot bookings and confirmations.',
    icon: <CalendarCheck className="h-5 w-5 text-violet-500" />,
  },
  {
    key: 'follower',
    label: 'Company Follower Alerts',
    description: 'Be notified when a company you follow posts a new job.',
    icon: <Users className="h-5 w-5 text-rose-500" />,
  },
];

export default function NotificationPreferencesPage() {
  const { profile, refreshProfile } = useAuth();
  const [prefs, setPrefs] = useState<NotificationPreferences>(DEFAULT_PREFS);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  // Initialise from profile once loaded
  useEffect(() => {
    if (profile?.notification_preferences) {
      setPrefs({ ...DEFAULT_PREFS, ...profile.notification_preferences });
    }
  }, [profile]);

  const toggle = (key: keyof NotificationPreferences) => {
    setPrefs(prev => ({ ...prev, [key]: !prev[key] }));
    setDirty(true);
  };

  const enableAll = () => {
    setPrefs({ job_match: true, bid_status: true, application_status: true, new_message: true, interview: true, follower: true });
    setDirty(true);
  };

  const disableAll = () => {
    setPrefs({ job_match: false, bid_status: false, application_status: false, new_message: false, interview: false, follower: false });
    setDirty(true);
  };

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    try {
      await updateProfile(profile.id, { notification_preferences: prefs });
      await refreshProfile();
      setDirty(false);
      toast.success('Notification preferences saved.');
    } catch {
      toast.error('Failed to save preferences. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const enabledCount = Object.values(prefs).filter(Boolean).length;

  if (!profile) {
    return (
      <DashboardLayout>
        <div className="mx-auto max-w-2xl px-4 py-8 space-y-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <PageMeta title="Notification Preferences | 360JobAI" description="Customise when and how you receive alerts for jobs, applications, and messages on 360JobAI." />
      <div className="mx-auto max-w-2xl px-4 md:px-6 py-8 space-y-6">

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10">
                <Bell className="h-5 w-5 text-primary" />
              </div>
              <h1 className="text-xl font-bold text-foreground">Notification Preferences</h1>
            </div>
            <p className="text-sm text-muted-foreground pl-11">
              Choose which in-app notifications and toasts you receive.
            </p>
          </div>
          <Badge variant="outline" className="shrink-0 tabular-nums">
            {enabledCount}/{PREF_ITEMS.length} enabled
          </Badge>
        </div>

        {/* Quick actions */}
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={enableAll} className="text-xs">
            Enable all
          </Button>
          <Button variant="outline" size="sm" onClick={disableAll} className="text-xs">
            Disable all
          </Button>
        </div>

        {/* Preference cards */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              Notification Types
            </CardTitle>
            <CardDescription>
              Toggling a type off suppresses both the in-app toast and the bell badge for that category.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {PREF_ITEMS.map((item, idx) => (
                <div key={item.key}>
                  <div className="flex items-center gap-4 px-6 py-4">
                    {/* Icon */}
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted">
                      {item.icon}
                    </div>

                    {/* Text */}
                    <div className="flex-1 min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Label
                          htmlFor={`pref-${item.key}`}
                          className="text-sm font-medium cursor-pointer"
                        >
                          {item.label}
                        </Label>
                        {item.badge && (
                          <Badge variant={item.badgeVariant ?? 'secondary'} className="text-[10px] py-0 px-1.5 h-4">
                            {item.badge}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground text-pretty leading-snug">
                        {item.description}
                      </p>
                    </div>

                    {/* Toggle */}
                    <Switch
                      id={`pref-${item.key}`}
                      checked={prefs[item.key]}
                      onCheckedChange={() => toggle(item.key)}
                      aria-label={`Toggle ${item.label}`}
                    />
                  </div>
                  {idx < PREF_ITEMS.length - 1 && <Separator className="mx-6 w-auto" />}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* How it works info card */}
        <Card className="border-dashed bg-muted/30">
          <CardContent className="py-4 px-5">
            <p className="text-xs text-muted-foreground text-pretty leading-relaxed">
              <span className="font-medium text-foreground">How it works:</span>{' '}
              Notifications are delivered instantly via Supabase Realtime while you're logged in.
              Disabled types are filtered client-side — the notification is still written to your
              history so you can review it in the bell panel at any time.
            </p>
          </CardContent>
        </Card>

        {/* Save button */}
        <div className="flex justify-end">
          <Button
            onClick={handleSave}
            disabled={saving || !dirty}
            className="min-w-28 gap-2"
          >
            {saving
              ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</>
              : <><Save className="h-4 w-4" /> Save Changes</>
            }
          </Button>
        </div>

      </div>
    </DashboardLayout>
  );
}

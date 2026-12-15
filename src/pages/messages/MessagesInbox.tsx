import PageMeta from '@/components/common/PageMeta';
// @refresh reset
import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layouts/MainLayout';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { MessageSquare, Search, Clock } from 'lucide-react';
import { supabase } from '@/db/supabase';
import { useRealtimeChannel } from '@/hooks/useRealtimeChannel';
import { timeAgo } from '@/lib/timeAgo';
import { useAuth } from '@/contexts/AuthContext';

interface ConversationRow {
  id: string;
  other_user_id: string;
  other_name: string | null;
  other_company: string | null;
  other_avatar: string | null;
  other_role: string | null;
  last_message: string | null;
  last_message_at: string;
  unread: number;
}


function getDisplayName(row: ConversationRow) {
  if (row.other_role === 'employer') return row.other_company || row.other_name || 'Company';
  return row.other_name || 'Freelancer';
}

function getInitials(row: ConversationRow) {
  const name = getDisplayName(row);
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

export default function MessagesInbox() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [convs, setConvs] = useState<ConversationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      // Fetch conversations with the other participant's profile
      const { data, error } = await supabase
        .from('conversations')
        .select(`
          id, last_message_at,
          participant_a, participant_b
        `)
        .or(`participant_a.eq.${user.id},participant_b.eq.${user.id}`)
        .order('last_message_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      if (!data) return;

      // Fetch profiles + last message + unread count for each conversation
      const enriched = await Promise.all(
        data.map(async (c) => {
          const otherId = c.participant_a === user.id ? c.participant_b : c.participant_a;

          const [profileRes, lastMsgRes, unreadRes] = await Promise.all([
            supabase
              .from('profiles')
              .select('id, full_name, company_name, avatar_url, role')
              .eq('id', otherId)
              .maybeSingle(),
            supabase
              .from('messages')
              .select('content, created_at')
              .eq('conversation_id', c.id)
              .order('created_at', { ascending: false })
              .limit(1)
              .maybeSingle(),
            supabase
              .from('messages')
              .select('id', { count: 'exact', head: true })
              .eq('conversation_id', c.id)
              .neq('sender_id', user.id)
              .is('read_at', null),
          ]);

          return {
            id: c.id,
            other_user_id: otherId,
            other_name: profileRes.data?.full_name ?? null,
            other_company: profileRes.data?.company_name ?? null,
            other_avatar: profileRes.data?.avatar_url ?? null,
            other_role: profileRes.data?.role ?? null,
            last_message: lastMsgRes.data?.content ?? null,
            last_message_at: lastMsgRes.data?.created_at ?? c.last_message_at,
            unread: unreadRes.count ?? 0,
          } as ConversationRow;
        })
      );

      setConvs(enriched);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // When a conversation is opened, mark all its unread messages as read and refresh inbox
  const markAllRead = useCallback(async (convId: string) => {
    if (!user) return;
    // Optimistically zero the badge immediately in local state
    setConvs(prev => prev.map(c => c.id === convId ? { ...c, unread: 0 } : c));
    await supabase
      .from('messages')
      .update({ read_at: new Date().toISOString() })
      .eq('conversation_id', convId)
      .neq('sender_id', user.id)
      .is('read_at', null);
    // Refresh inbox so badge stays accurate with real DB state
    load();
  }, [user, load]);

  useEffect(() => { load(); }, [load]);

  // Realtime: refresh when a new message arrives in any of our conversations
  useRealtimeChannel('inbox-messages', [
    { event: 'INSERT', table: 'messages', callback: () => load() },
  ], [load]);

  const filtered = convs.filter(c => {
    const name = getDisplayName(c).toLowerCase();
    const last = (c.last_message ?? '').toLowerCase();
    const q = search.toLowerCase();
    return name.includes(q) || last.includes(q);
  });

  return (
    <MainLayout hideFooter>
      <PageMeta title="Messages | 360JobAI" description="Your 360JobAI inbox — chat with employers, job seekers, and hiring teams." />
      <div className="mx-auto max-w-2xl px-4 md:px-6 py-8 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-primary" /> Messages
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">Conversations with companies and freelancers</p>
          </div>
          {convs.some(c => c.unread > 0) && (
            <Badge className="bg-primary text-primary-foreground">
              {convs.reduce((a, c) => a + c.unread, 0)} unread
            </Badge>
          )}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search conversations…"
            className="pl-9"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* List */}
        <div className="rounded-xl border border-border bg-card overflow-hidden divide-y divide-border">
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 p-4">
                <Skeleton className="h-10 w-10 rounded-full bg-muted shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-32 bg-muted" />
                  <Skeleton className="h-3 w-56 bg-muted" />
                </div>
                <Skeleton className="h-3 w-12 bg-muted shrink-0" />
              </div>
            ))
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
                <MessageSquare className="h-7 w-7 text-muted-foreground/40" />
              </div>
              <p className="font-semibold text-base">No conversations yet</p>
              <p className="text-sm text-muted-foreground text-center max-w-xs">
                {search ? 'No results found.' : 'Start a conversation by messaging a company or freelancer.'}
              </p>
              {!search && (
                <Button size="sm" onClick={() => navigate('/freelance')}>
                  Browse Freelance Projects
                </Button>
              )}
            </div>
          ) : (
            filtered.map(conv => (
              <Link
                key={conv.id}
                to={`/messages/${conv.id}`}
                onClick={() => conv.unread > 0 && markAllRead(conv.id)}
                className="flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors group"
              >
                <div className="relative shrink-0">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={conv.other_avatar ?? ''} />
                    <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                      {getInitials(conv)}
                    </AvatarFallback>
                  </Avatar>
                  {conv.unread > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground px-1">
                      {conv.unread > 9 ? '9+' : conv.unread}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className={`text-sm truncate ${conv.unread > 0 ? 'font-bold text-foreground' : 'font-medium text-foreground'}`}>
                      {getDisplayName(conv)}
                    </p>
                    <span className="text-[10px] text-muted-foreground shrink-0 flex items-center gap-0.5 tabular-nums">
                      <Clock className="h-2.5 w-2.5" />{timeAgo(conv.last_message_at)}
                    </span>
                  </div>
                  <p className={`text-xs truncate mt-0.5 ${conv.unread > 0 ? 'text-foreground/80' : 'text-muted-foreground'}`}>
                    {conv.last_message ?? 'No messages yet'}
                  </p>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </MainLayout>
  );
}

import PageMeta from '@/components/common/PageMeta';
// @refresh reset
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import MainLayout from '@/components/layouts/MainLayout';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Send, Check, CheckCheck } from 'lucide-react';
import { supabase } from '@/db/supabase';
import { useRealtimeChannel } from '@/hooks/useRealtimeChannel';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface Message {
  id: string;
  sender_id: string;
  content: string;
  created_at: string;
  read_at: string | null;
}

interface OtherProfile {
  id: string;
  full_name: string | null;
  company_name: string | null;
  avatar_url: string | null;
  role: string | null;
}

function formatTime(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  if (sameDay) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' ' +
    d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function groupByDay(msgs: Message[]) {
  const groups: { label: string; msgs: Message[] }[] = [];
  let currentDay = '';
  for (const m of msgs) {
    const day = new Date(m.created_at).toDateString();
    if (day !== currentDay) {
      currentDay = day;
      const d = new Date(m.created_at);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(today.getDate() - 1);
      let label = d.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
      if (d.toDateString() === today.toDateString()) label = 'Today';
      else if (d.toDateString() === yesterday.toDateString()) label = 'Yesterday';
      groups.push({ label, msgs: [m] });
    } else {
      groups[groups.length - 1].msgs.push(m);
    }
  }
  return groups;
}

export default function ConversationPage() {
  const { id: convId } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [messages, setMessages] = useState<Message[]>([]);
  const [otherProfile, setOtherProfile] = useState<OtherProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [draft, setDraft] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    bottomRef.current?.scrollIntoView({ behavior });
  };

  // Load conversation + other profile
  const loadConversation = useCallback(async () => {
    if (!convId || !user) return;

    const { data: conv, error } = await supabase
      .from('conversations')
      .select('id, participant_a, participant_b')
      .eq('id', convId)
      .maybeSingle();

    if (error || !conv) {
      toast.error('Conversation not found');
      navigate('/messages');
      return;
    }

    const otherId = conv.participant_a === user.id ? conv.participant_b : conv.participant_a;

    const [profileRes, msgsRes] = await Promise.all([
      supabase
        .from('profiles')
        .select('id, full_name, company_name, avatar_url, role')
        .eq('id', otherId)
        .maybeSingle(),
      supabase
        .from('messages')
        .select('id, sender_id, content, created_at, read_at')
        .eq('conversation_id', convId)
        .order('created_at', { ascending: true })
        .limit(200),
    ]);

    setOtherProfile(profileRes.data ?? null);

    const allMsgs: Message[] = Array.isArray(msgsRes.data) ? msgsRes.data : [];

    // Mark unread messages as read immediately — optimistic + persisted
    const now = new Date().toISOString();
    const unreadIds = allMsgs
      .filter(m => m.sender_id !== user.id && !m.read_at)
      .map(m => m.id);

    // Optimistically update local state so UI reflects read status instantly
    const readMsgs = allMsgs.map(m =>
      unreadIds.includes(m.id) ? { ...m, read_at: now } : m
    );
    setMessages(readMsgs);
    setLoading(false);

    // Persist to DB
    if (unreadIds.length > 0) {
      await supabase
        .from('messages')
        .update({ read_at: now })
        .in('id', unreadIds);
    }
  }, [convId, user, navigate]);

  useEffect(() => {
    loadConversation();
  }, [loadConversation]);

  useEffect(() => {
    if (!loading) scrollToBottom('instant');
  }, [loading]);

  useEffect(() => {
    scrollToBottom();
  }, [messages.length]);

  // Realtime: listen for new messages in this conversation
  useRealtimeChannel(
    convId ? `conv-${convId}` : 'conv-disabled',
    convId && user ? [
      {
        event: 'INSERT',
        table: 'messages',
        filter: `conversation_id=eq.${convId}`,
        callback: async (payload) => {
          const m = payload.new as Message;
          const now = new Date().toISOString();
          // If the message is from the other person, mark as read immediately
          const markedRead = (user && m.sender_id !== user.id)
            ? { ...m, read_at: now }
            : m;
          setMessages(prev => {
            if (prev.some(x => x.id === markedRead.id)) return prev;
            return [...prev, markedRead];
          });
          if (user && m.sender_id !== user.id) {
            await supabase
              .from('messages')
              .update({ read_at: now })
              .eq('id', m.id);
          }
        },
      },
    ] : [],
    [convId, user?.id],
  );

  const handleSend = async () => {
    const content = draft.trim();
    if (!content || !convId || !user) return;
    setSending(true);
    setDraft('');
    try {
      const { error } = await supabase
        .from('messages')
        .insert({ conversation_id: convId, sender_id: user.id, content });
      if (error) throw error;

      // Update conversation last_message_at
      await supabase
        .from('conversations')
        .update({ last_message_at: new Date().toISOString() })
        .eq('id', convId);
        
      // Trigger AI auto-reply from the other side via edge function
      if (otherProfile) {
        setTimeout(async () => {
          try {
            await supabase.functions.invoke('chat-auto-reply', {
              body: {
                conversation_id: convId,
                message_content: content,
                employer_id: otherProfile.id,
                context: {
                  role: otherProfile.role ?? undefined,
                  company_name: otherProfile.company_name ?? undefined,
                },
              },
            });
          } catch { /* auto-reply is best-effort */ }
        }, 1500);
      }
    } catch {
      toast.error('Failed to send message');
      setDraft(content); // restore on error
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const otherName = otherProfile
    ? (otherProfile.role === 'employer'
        ? otherProfile.company_name || otherProfile.full_name
        : otherProfile.full_name) ?? 'Unknown'
    : 'Loading…';

  const otherInitials = otherName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const groups = groupByDay(messages);

  return (
    <MainLayout hideFooter>
      <PageMeta title="Conversation | 360JobAI" description="Continue your conversation on 360JobAI." />
      <div className="mx-auto max-w-2xl px-4 md:px-6 py-6 flex flex-col" style={{ height: 'calc(100vh - 8rem)' }}>
        {/* Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-border shrink-0">
          <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => navigate('/messages')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          {loading ? (
            <div className="flex items-center gap-2">
              <Skeleton className="h-9 w-9 rounded-full bg-muted" />
              <Skeleton className="h-4 w-32 bg-muted" />
            </div>
          ) : (
            <Link
              to={otherProfile?.role === 'employer' ? `/company/${otherProfile.id}` : `/freelancer/${otherProfile?.id}`}
              className="flex items-center gap-2.5 hover:opacity-80 transition-opacity min-w-0"
            >
              <Avatar className="h-9 w-9 shrink-0">
                <AvatarImage src={otherProfile?.avatar_url ?? ''} />
                <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">{otherInitials}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">{otherName}</p>
                <p className="text-[10px] text-muted-foreground capitalize">
                  {otherProfile?.role === 'employer' ? 'Company' : 'Freelancer'}
                </p>
              </div>
            </Link>
          )}
        </div>

        {/* Message thread */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4 min-h-0">
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className={`flex ${i % 2 === 0 ? '' : 'justify-end'}`}>
                  <Skeleton className={`h-10 rounded-2xl bg-muted ${i % 2 === 0 ? 'w-2/3' : 'w-1/2'}`} />
                </div>
              ))}
            </div>
          ) : groups.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-2 text-center">
              <div className="h-12 w-12 rounded-2xl bg-muted flex items-center justify-center">
                <Send className="h-5 w-5 text-muted-foreground/40" />
              </div>
              <p className="text-sm font-medium">Start the conversation</p>
              <p className="text-xs text-muted-foreground">
                Send a message to {otherName}
              </p>
            </div>
          ) : (
            groups.map(group => (
              <div key={group.label}>
                {/* Day separator */}
                <div className="flex items-center gap-3 my-4">
                  <div className="flex-1 h-px bg-border" />
                  <span className="text-[10px] text-muted-foreground font-medium px-2">{group.label}</span>
                  <div className="flex-1 h-px bg-border" />
                </div>
                <div className="space-y-1.5">
                  {group.msgs.map((msg, idx) => {
                    const isMe = msg.sender_id === user?.id;
                    const prevMsg = group.msgs[idx - 1];
                    const showAvatar = !isMe && (!prevMsg || prevMsg.sender_id !== msg.sender_id);
                    return (
                      <div key={msg.id} className={`flex items-end gap-2 ${isMe ? 'justify-end' : 'justify-start'}`}>
                        {/* Other person's avatar */}
                        {!isMe && (
                          <div className="w-6 shrink-0 mb-0.5">
                            {showAvatar && (
                              <Avatar className="h-6 w-6">
                                <AvatarImage src={otherProfile?.avatar_url ?? ''} />
                                <AvatarFallback className="bg-primary/10 text-primary text-[9px] font-bold">{otherInitials}</AvatarFallback>
                              </Avatar>
                            )}
                          </div>
                        )}
                        <div className={`group max-w-[75%] flex flex-col gap-0.5 ${isMe ? 'items-end' : 'items-start'}`}>
                          <div className={`px-3.5 py-2 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap break-words ${
                            isMe
                              ? 'bg-primary text-primary-foreground rounded-br-sm'
                              : 'bg-muted text-foreground rounded-bl-sm'
                          }`}>
                            {msg.content}
                          </div>
                          <div className={`flex items-center gap-1 text-[9px] text-muted-foreground/60 px-1 opacity-0 group-hover:opacity-100 transition-opacity ${isMe ? 'flex-row-reverse' : ''}`}>
                            <span className="tabular-nums">{formatTime(msg.created_at)}</span>
                            {isMe && (
                              msg.read_at
                                ? <CheckCheck className="h-2.5 w-2.5 text-primary" />
                                : <Check className="h-2.5 w-2.5" />
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input bar */}
        <div className="border-t border-border pt-3 shrink-0">
          <div className="flex items-end gap-2">
            <Textarea
              ref={inputRef}
              placeholder={`Message ${otherName}…`}
              className="flex-1 min-h-[44px] max-h-32 resize-none text-sm py-3 px-3"
              value={draft}
              onChange={e => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
            />
            <Button
              size="icon"
              className="h-11 w-11 shrink-0"
              onClick={handleSend}
              disabled={!draft.trim() || sending}
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-[10px] text-muted-foreground mt-1.5 px-1">
            Press Enter to send · Shift+Enter for new line
          </p>
        </div>
      </div>
    </MainLayout>
  );
}

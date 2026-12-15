import PageMeta from '@/components/common/PageMeta';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Lightbulb, Send, StopCircle, Trash2, ChevronDown,
  Briefcase, FileText, DollarSign, TrendingUp, Target, Users, RefreshCw,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { getChatHistory, saveChatMessage } from '@/lib/api';
import { sendStreamRequest } from '@/lib/sse';
import { Streamdown } from 'streamdown';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

// ── Types ──────────────────────────────────────────────────────────────────
interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  streaming?: boolean;
  topic?: TopicKey;
}

type TopicKey = 'resume' | 'interview' | 'salary' | 'career' | 'jobsearch' | 'networking' | 'general';

interface Topic {
  key: TopicKey;
  label: string;
  icon: React.ReactNode;
  color: string;
  system: string;
  starters: string[];
}

// ── Topic definitions ───────────────────────────────────────────────────────
const TOPICS: Topic[] = [
  {
    key: 'resume',
    label: 'Resume & CV',
    icon: <FileText className="h-4 w-4" />,
    color: 'bg-blue-500/10 text-blue-400 border-blue-500/20 hover:bg-blue-500/20',
    system: `You are an expert resume and CV coach with 15+ years of experience in recruiting and career development. 
You help job seekers craft compelling resumes that pass ATS systems and impress hiring managers.
Focus on: ATS optimization, action verbs, quantifiable achievements, formatting best practices, tailoring for specific roles.
Be specific, practical, and provide concrete examples. Keep advice actionable.`,
    starters: [
      'How do I make my resume ATS-friendly?',
      'What are the best action verbs for a tech resume?',
      'How do I show impact with numbers on my resume?',
      'Should I include a summary or objective statement?',
    ],
  },
  {
    key: 'interview',
    label: 'Interview Prep',
    icon: <Users className="h-4 w-4" />,
    color: 'bg-violet-500/10 text-violet-400 border-violet-500/20 hover:bg-violet-500/20',
    system: `You are an expert interview coach who has helped thousands of candidates land jobs at top companies.
You specialize in behavioral interviews (STAR method), technical interviews, case interviews, and salary negotiation.
Focus on: STAR technique, common questions, company research, body language, follow-up strategies.
Give practical, confidence-boosting advice with real example answers.`,
    starters: [
      'Walk me through the STAR interview method',
      'How do I answer "Tell me about yourself"?',
      'What questions should I ask the interviewer?',
      'How do I handle gaps in my employment?',
    ],
  },
  {
    key: 'salary',
    label: 'Salary & Offers',
    icon: <DollarSign className="h-4 w-4" />,
    color: 'bg-green-500/10 text-green-400 border-green-500/20 hover:bg-green-500/20',
    system: `You are an expert salary negotiation and compensation coach. You help professionals maximize their earning potential.
You know market rates, negotiation tactics, and how to evaluate total compensation packages.
Focus on: research strategies, negotiation scripts, counter-offer techniques, benefits evaluation, equity/stock options.
Be assertive and give specific negotiation language and scripts.`,
    starters: [
      'How do I research market salary for my role?',
      'What should I say when they ask my salary expectations?',
      'How do I negotiate a counter-offer?',
      'Should I accept equity instead of higher salary?',
    ],
  },
  {
    key: 'career',
    label: 'Career Planning',
    icon: <TrendingUp className="h-4 w-4" />,
    color: 'bg-orange-500/10 text-orange-400 border-orange-500/20 hover:bg-orange-500/20',
    system: `You are a seasoned career coach and strategist who helps professionals navigate career transitions and growth.
You provide guidance on career paths, skill development, promotions, pivots, and long-term career strategy.
Focus on: career mapping, skill gap analysis, promotion strategies, industry transitions, personal branding.
Be visionary but practical — help users take concrete next steps.`,
    starters: [
      'How do I plan my career for the next 5 years?',
      'I want to switch industries — where do I start?',
      'How do I get promoted faster?',
      'What skills are most valuable in 2025?',
    ],
  },
  {
    key: 'jobsearch',
    label: 'Job Search',
    icon: <Target className="h-4 w-4" />,
    color: 'bg-rose-500/10 text-rose-400 border-rose-500/20 hover:bg-rose-500/20',
    system: `You are a job search strategist who knows how to find and land jobs efficiently in today's market.
You help candidates optimize their job search, use multiple channels, and stand out from the competition.
Focus on: job board strategies, recruiter outreach, application tracking, LinkedIn optimization, referral networks.
Give tactical, step-by-step advice with timelines.`,
    starters: [
      'What is the most effective job search strategy?',
      'How do I optimize my LinkedIn for recruiters?',
      'How do I cold-message a hiring manager?',
      'How many jobs should I apply to per week?',
    ],
  },
  {
    key: 'networking',
    label: 'Networking',
    icon: <Briefcase className="h-4 w-4" />,
    color: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20 hover:bg-cyan-500/20',
    system: `You are a professional networking expert who helps people build authentic, valuable career relationships.
You know how to leverage LinkedIn, industry events, informational interviews, and referrals to advance careers.
Focus on: LinkedIn outreach scripts, informational interview techniques, relationship building, event networking, referral requests.
Provide ready-to-use templates and specific language people can adapt.`,
    starters: [
      'How do I network without feeling awkward?',
      'Write me a LinkedIn connection request message',
      'How do I ask for an informational interview?',
      'How do I maintain my professional network?',
    ],
  },
];

const TOPIC_MAP = Object.fromEntries(TOPICS.map(t => [t.key, t])) as Record<TopicKey, Topic>;

// Shared general system prompt used as fallback when no specific topic is selected
const GENERAL_SYSTEM = `You are an expert AI career coach for 360JobAI. You help job seekers and employers with all career-related topics:
resume writing, interview preparation, salary negotiation, career planning, job search strategies, and professional networking.
Be concise, practical, and encouraging. Format responses with bullet points when helpful. Keep answers focused and actionable.`;

// ── Component ───────────────────────────────────────────────────────────────
export default function CareerAdvicePage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const [activeTopic, setActiveTopic] = useState<TopicKey | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [isStreaming, setIsStreaming] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const messagesRef = useRef<Message[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { messagesRef.current = messages; }, [messages]);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    // Load last 30 chat history messages (shared chat_messages table, filtered by a career-advice context)
    getChatHistory(user.id).then(history => {
      setMessages(history.map(m => ({
        id: m.id,
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })));
    }).catch(() => {}).finally(() => setLoading(false));
  }, [user]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Show scroll-to-bottom button when scrolled up
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(distFromBottom > 120);
  }, []);

  const scrollToBottom = () => bottomRef.current?.scrollIntoView({ behavior: 'smooth' });

  // Auto-resize textarea
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  };

  const systemPrompt = activeTopic ? TOPIC_MAP[activeTopic].system : GENERAL_SYSTEM;

  const sendMessage = async (text: string) => {
    if (!text.trim() || isStreaming || !user) return;

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text.trim(),
      topic: activeTopic ?? undefined,
    };
    const assistantId = crypto.randomUUID();
    const assistantMsg: Message = {
      id: assistantId,
      role: 'assistant',
      content: '',
      streaming: true,
      topic: activeTopic ?? undefined,
    };

    setMessages(prev => [...prev, userMsg, assistantMsg]);
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    setIsStreaming(true);

    saveChatMessage(user.id, 'user', userMsg.content).catch(() => {});

    // Build OpenAI messages from history (last 20 msgs for context)
    const history = messagesRef.current.slice(-20);
    const contents = [
      { role: 'user' as const, parts: [{ text: systemPrompt }] },
      { role: 'model' as const, parts: [{ text: "Understood! I'm your dedicated career coach on 360JobAI. How can I help you today?" }] },
      ...history.map(m => ({
        role: m.role === 'user' ? 'user' as const : 'model' as const,
        parts: [{ text: m.content }],
      })),
      { role: 'user' as const, parts: [{ text: userMsg.content }] },
    ];

    let fullResponse = '';
    abortRef.current = new AbortController();

    await sendStreamRequest({
      functionName: 'large-language-model',
      requestBody: { contents },
      signal: abortRef.current.signal,
      onData: (data) => {
        if (data === '[DONE]') return;
        try {
          const parsed = JSON.parse(data);
          const chunk = parsed?.choices?.[0]?.delta?.content ?? '';
          if (chunk) {
            fullResponse += chunk;
            setMessages(prev =>
              prev.map(m => m.id === assistantId ? { ...m, content: fullResponse } : m)
            );
          }
        } catch { /* partial chunk */ }
      },
      onComplete: () => {
        setIsStreaming(false);
        setMessages(prev =>
          prev.map(m => m.id === assistantId ? { ...m, streaming: false } : m)
        );
        if (fullResponse) {
          saveChatMessage(user!.id, 'assistant', fullResponse).catch(() => {});
        }
      },
      onError: () => {
        setIsStreaming(false);
        setMessages(prev =>
          prev.map(m =>
            m.id === assistantId
              ? { ...m, content: 'Sorry, I encountered an error. Please try again.', streaming: false }
              : m
          )
        );
        toast.error('AI response failed — please try again');
      },
    });
  };

  const handleStop = () => { abortRef.current?.abort(); setIsStreaming(false); };

  const handleClear = () => {
    setMessages([]);
    setActiveTopic(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const switchTopic = (key: TopicKey) => {
    setActiveTopic(prev => prev === key ? null : key);
  };

  const topic = activeTopic ? TOPIC_MAP[activeTopic] : null;

  if (!user) return null;

  return (
    <DashboardLayout>
      <PageMeta
        title="AI Career Advice | 360JobAI"
        description="Get personalized AI-powered career advice on resume writing, interview prep, salary negotiation, and career planning."
      />

      <div className="flex flex-col h-[calc(100dvh-152px)] md:h-[calc(100dvh-104px)] max-w-3xl mx-auto w-full">

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <div className="shrink-0 mb-3">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary/80 to-accent/60">
                <Lightbulb className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-base font-bold leading-tight">AI Career Advisor</h1>
                <p className="text-xs text-muted-foreground">
                  {topic ? `Focused on: ${topic.label}` : 'Powered by NVIDIA NIM'}
                </p>
              </div>
            </div>
            {messages.length > 0 && (
              <Button
                variant="ghost" size="sm"
                className="h-8 text-xs gap-1.5 text-muted-foreground shrink-0"
                onClick={handleClear}
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Clear</span>
              </Button>
            )}
          </div>

          {/* Topic pills */}
          <div className="flex gap-1.5 flex-wrap">
            {TOPICS.map(t => (
              <button
                key={t.key}
                onClick={() => switchTopic(t.key)}
                className={cn(
                  'flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors',
                  activeTopic === t.key
                    ? t.color + ' ring-1 ring-current/30'
                    : 'border-border text-muted-foreground hover:bg-muted/60'
                )}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Messages ────────────────────────────────────────────────────── */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto min-h-0 space-y-4 pb-4 relative"
        >
          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-16 bg-muted rounded-lg" />)}
            </div>
          ) : messages.length === 0 ? (
            /* ── Empty state ── */
            <div className="flex flex-col items-center justify-center h-full text-center px-4 py-8">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary/80 to-accent/60 mb-4">
                <Lightbulb className="h-8 w-8 text-primary-foreground" />
              </div>
              <h2 className="font-semibold mb-1 text-balance">Your AI Career Advisor</h2>
              <p className="text-sm text-muted-foreground mb-5 text-pretty max-w-sm">
                {topic
                  ? `Ask me anything about ${topic.label.toLowerCase()} — I'll give you expert, personalized guidance.`
                  : 'Pick a topic above for focused advice, or ask me anything about your career journey.'}
              </p>
              {/* Starter questions for active topic */}
              {topic && (
                <div className="grid grid-cols-1 gap-2 w-full max-w-sm md:grid-cols-2">
                  {topic.starters.map(q => (
                    <button
                      key={q}
                      onClick={() => sendMessage(q)}
                      className="text-left text-xs p-3 rounded-md border border-border hover:bg-muted/50 hover:border-primary/30 transition-colors text-muted-foreground"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
              {/* Generic starters when no topic */}
              {!topic && (
                <div className="grid grid-cols-1 gap-2 w-full max-w-sm md:grid-cols-2">
                  {[
                    'How do I stand out in a competitive job market?',
                    'What skills should I learn in 2025?',
                    'How do I negotiate a higher salary?',
                    'How do I pivot to a new industry?',
                  ].map(q => (
                    <button
                      key={q}
                      onClick={() => sendMessage(q)}
                      className="text-left text-xs p-3 rounded-md border border-border hover:bg-muted/50 hover:border-primary/30 transition-colors text-muted-foreground"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            messages.map(msg => (
              <div
                key={msg.id}
                className={cn('flex gap-3', msg.role === 'user' ? 'flex-row-reverse' : 'flex-row')}
              >
                {/* Avatar */}
                <div className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                  msg.role === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-gradient-to-br from-primary/80 to-accent/60 text-primary-foreground'
                )}>
                  {msg.role === 'user'
                    ? (profile?.full_name?.[0]?.toUpperCase() ?? 'U')
                    : <Lightbulb className="h-4 w-4" />
                  }
                </div>

                {/* Bubble */}
                <div className={cn(
                  'max-w-[82%] min-w-0 rounded-2xl px-4 py-2.5 text-sm',
                  msg.role === 'user'
                    ? 'bg-primary text-primary-foreground rounded-tr-sm'
                    : 'bg-card border border-border text-foreground rounded-tl-sm'
                )}>
                  {/* Topic badge on first AI message in a topic context */}
                  {msg.role === 'assistant' && msg.topic && (
                    <div className="mb-1.5">
                      <span className={cn(
                        'inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full border',
                        TOPIC_MAP[msg.topic].color
                      )}>
                        {TOPIC_MAP[msg.topic].icon}
                        {TOPIC_MAP[msg.topic].label}
                      </span>
                    </div>
                  )}
                  {msg.role === 'assistant' ? (
                    <div className="prose prose-sm max-w-none dark:prose-invert">
                      <Streamdown parseIncompleteMarkdown isAnimating={!!msg.streaming}>
                        {msg.content || (msg.streaming ? '▋' : '')}
                      </Streamdown>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  )}
                </div>
              </div>
            ))
          )}

          {/* Scroll-to-bottom button */}
          {showScrollBtn && (
            <button
              onClick={scrollToBottom}
              className="fixed bottom-28 right-6 md:right-8 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary/90 transition-all"
            >
              <ChevronDown className="h-4 w-4" />
            </button>
          )}

          <div ref={bottomRef} />
        </div>

        {/* ── Input area ──────────────────────────────────────────────────── */}
        <div className="shrink-0 border-t border-border pt-3">
          {/* Refresh topic starters when topic active + messages exist */}
          {activeTopic && messages.length > 0 && !isStreaming && (
            <div className="flex gap-2 mb-2 overflow-x-auto pb-1 scrollbar-none">
              {TOPIC_MAP[activeTopic].starters.slice(0, 2).map(s => (
                <button
                  key={s}
                  onClick={() => sendMessage(s)}
                  className="shrink-0 text-[11px] px-2.5 py-1 rounded-full border border-border text-muted-foreground hover:bg-muted/60 hover:border-primary/30 transition-colors whitespace-nowrap"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <div className="flex gap-2 items-end">
            <div className="flex-1 min-w-0 relative">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder={
                  topic
                    ? `Ask about ${topic.label.toLowerCase()}… (Shift+Enter for new line)`
                    : 'Ask your career coach anything… (Shift+Enter for new line)'
                }
                disabled={isStreaming}
                rows={1}
                className="w-full resize-none rounded-xl border border-border bg-muted/30 px-3.5 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50 min-h-[44px] max-h-40"
              />
            </div>

            {isStreaming ? (
              <Button
                type="button" variant="outline" size="sm"
                onClick={handleStop}
                className="h-11 w-11 shrink-0 rounded-xl p-0"
              >
                <StopCircle className="h-4 w-4 text-destructive" />
              </Button>
            ) : (
              <Button
                type="button"
                disabled={!input.trim()}
                onClick={() => sendMessage(input)}
                className="h-11 w-11 shrink-0 rounded-xl p-0"
              >
                <Send className="h-4 w-4" />
              </Button>
            )}
          </div>
          <p className="text-[10px] text-muted-foreground text-center mt-2">
            AI advice is for guidance only — always verify with industry professionals.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}

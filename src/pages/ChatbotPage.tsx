import PageMeta from '@/components/common/PageMeta';
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Bot, Send, StopCircle, User, Trash2,
  FileText, Briefcase, MessageSquare, BarChart2, Sparkles,
} from 'lucide-react';

const WHATSAPP_URL = 'https://wa.me/918956562443';
import { useAuth } from '@/contexts/AuthContext';
import { getChatHistory, saveChatMessage } from '@/lib/api';
import { sendStreamRequest } from '@/lib/sse';
import { Streamdown } from 'streamdown';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  streaming?: boolean;
  ts: string; // "10:52 AM"
}

const SYSTEM_PROMPT = `You are an expert AI career coach for 360JobAI platform. You help job seekers and employers with:
- Career advice and job search strategies
- Resume writing tips and feedback
- Interview preparation and common questions
- Salary negotiation tactics
- Industry trends and skills in demand
- Career path planning
- Cover letter writing

Be concise, practical, and encouraging. Format responses with bullet points when helpful. Keep answers focused and actionable.

If the user needs human support, direct them to contact us on WhatsApp at https://wa.me/918956562443`;

const QUICK_CHIPS = [
  { label: 'Improve\nmy resume',       icon: FileText,       q: 'How do I improve my resume?' },
  { label: 'Find jobs\nfor me',         icon: Briefcase,      q: 'How do I find the best jobs for my skills?' },
  { label: 'Interview\npreparation',    icon: MessageSquare,  q: 'Give me interview preparation tips.' },
  { label: 'Skills\nI need',            icon: BarChart2,      q: 'What skills are most in demand in 2025?' },
];

function nowTime() {
  return new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

// ── Bot avatar with green online dot ──────────────────────────────────────────
function BotAvatar({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const dims = size === 'lg' ? 'h-14 w-14' : size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';
  const icon = size === 'lg' ? 'h-7 w-7' : size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const dot  = size === 'lg' ? 'h-3.5 w-3.5 bottom-0.5 right-0.5' : 'h-2.5 w-2.5 bottom-0 right-0';
  return (
    <div className={`relative shrink-0 ${dims}`}>
      <div className={`${dims} rounded-full bg-gradient-to-br from-violet-600 to-purple-800 flex items-center justify-center shadow-lg shadow-violet-900/40`}>
        <Bot className={`${icon} text-white`} />
      </div>
      <span className={`absolute ${dot} rounded-full bg-emerald-400 border-2 border-[#12103a]`} />
    </div>
  );
}

// ── User avatar circle ────────────────────────────────────────────────────────
function UserAvatar() {
  return (
    <div className="h-8 w-8 shrink-0 rounded-full bg-violet-700/60 border border-violet-500/40 flex items-center justify-center">
      <User className="h-4 w-4 text-violet-200" />
    </div>
  );
}

export default function ChatbotPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [isStreaming, setIsStreaming] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const messagesRef = useRef<Message[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { messagesRef.current = messages; }, [messages]);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    getChatHistory(user.id).then(history => {
      setMessages(history.map(m => ({
        id: m.id,
        role: m.role as 'user' | 'assistant',
        content: m.content,
        ts: nowTime(),
      })));
    }).finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isStreaming || !user) return;
    const userMsg: Message = { id: crypto.randomUUID(), role: 'user', content: text.trim(), ts: nowTime() };
    const assistantId = crypto.randomUUID();
    const assistantMsg: Message = { id: assistantId, role: 'assistant', content: '', streaming: true, ts: nowTime() };

    setMessages(prev => [...prev, userMsg, assistantMsg]);
    setInput('');
    setIsStreaming(true);
    saveChatMessage(user.id, 'user', userMsg.content).catch(() => {});

    const history = messagesRef.current.slice(-20);
    const contents = [
      { role: 'user' as const, parts: [{ text: SYSTEM_PROMPT }] },
      { role: 'model' as const, parts: [{ text: "Understood! I'm your 360JobAI career coach. How can I help?" }] },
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
            setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content: fullResponse } : m));
          }
        } catch { /* incomplete chunk */ }
      },
      onComplete: () => {
        setIsStreaming(false);
        setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, streaming: false } : m));
        if (fullResponse) saveChatMessage(user!.id, 'assistant', fullResponse).catch(() => {});
      },
      onError: () => {
        setIsStreaming(false);
        setMessages(prev => prev.map(m =>
          m.id === assistantId
            ? { ...m, content: 'Sorry, I encountered an error. Please try again.', streaming: false }
            : m
        ));
      },
    });
  };

  const handleStop = () => { abortRef.current?.abort(); setIsStreaming(false); };
  const clearChat = () => { setMessages([]); };

  if (!user) return null;

  return (
    <DashboardLayout>
      <PageMeta
        title="AI Career Chatbot | 360JobAI"
        description="Get instant AI-powered career advice, resume tips, and job search guidance from the 360JobAI assistant."
      />

      {/* Full-height chat shell — deep navy background */}
      <div className="flex flex-col h-[calc(100dvh-152px)] md:h-[calc(100dvh-64px)] max-w-2xl mx-auto w-full rounded-2xl overflow-hidden bg-[#0d0b2e] md:bg-transparent">

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between px-4 py-3 shrink-0 border-b border-white/5 bg-[#0d0b2e]">
          <div className="flex items-center gap-3">
            <BotAvatar size="md" />
            <div>
              <h1 className="text-sm font-bold text-white leading-tight">AI Career Coach</h1>
              <p className="text-xs text-violet-300/70">Your smart career companion</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* WhatsApp human support button */}
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-all hover:scale-105"
              style={{ background: 'rgba(37,211,102,0.15)', border: '1px solid rgba(37,211,102,0.35)', color: '#25d366' }}
              title="Chat with us on WhatsApp"
            >
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg"
                alt="WhatsApp"
                className="h-3.5 w-3.5 shrink-0 object-contain"
                style={{ filter: 'brightness(0) saturate(100%) invert(52%) sepia(98%) saturate(400%) hue-rotate(90deg) brightness(105%)' }}
              />
              <span>Support</span>
            </a>
            {messages.length > 0 && (
              <button
                onClick={clearChat}
                className="flex items-center gap-1.5 text-xs text-violet-300/60 hover:text-violet-200 transition-colors px-2 py-1 rounded-lg hover:bg-white/5"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Clear chat</span>
              </button>
            )}
          </div>
        </div>

        {/* ── Messages area ────────────────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto min-h-0 px-3 py-4 space-y-3 bg-[#0d0b2e] scrollbar-thin scrollbar-thumb-violet-900/60 scrollbar-track-transparent">

          {loading ? (
            <div className="space-y-3 p-2">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-16 rounded-2xl bg-white/5" />
              ))}
            </div>

          ) : messages.length === 0 ? (
            /* ── Empty state ── */
            <div className="flex flex-col items-center justify-center h-full text-center px-4 py-8">
              <div className="mb-5">
                <BotAvatar size="lg" />
              </div>
              <h2 className="font-bold text-white mb-1 text-base">AI Career Coach</h2>
              <p className="text-xs text-violet-300/60 mb-1">Powered by NVIDIA NIM</p>
              <p className="text-sm text-violet-200/70 mt-3 mb-4 max-w-xs text-pretty">
                Ask me anything about your career — interview tips, resume advice, salary negotiation, and more.
              </p>
              {/* WhatsApp human support CTA */}
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mb-5 inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all hover:scale-105"
                style={{ background: 'rgba(37,211,102,0.15)', border: '1px solid rgba(37,211,102,0.35)', color: '#25d366' }}
              >
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg"
                  alt="WhatsApp"
                  className="h-4 w-4 shrink-0 object-contain"
                  style={{ filter: 'brightness(0) saturate(100%) invert(52%) sepia(98%) saturate(400%) hue-rotate(90deg) brightness(105%)' }}
                />
                Prefer human support? Chat on WhatsApp
              </a>
              {/* Quick chips in empty state too */}
              <div className="grid grid-cols-2 gap-2 w-full max-w-xs">
                {QUICK_CHIPS.map(chip => (
                  <button
                    key={chip.q}
                    onClick={() => sendMessage(chip.q)}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-violet-500/30 bg-violet-900/20 hover:bg-violet-800/30 hover:border-violet-400/50 transition-all text-left group"
                  >
                    <chip.icon className="h-4 w-4 text-violet-400 shrink-0 group-hover:text-violet-200 transition-colors" />
                    <span className="text-xs text-violet-200/80 group-hover:text-violet-100 leading-tight whitespace-pre-line">
                      {chip.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

          ) : (
            /* ── Message list ── */
            messages.map(msg => (
              <div key={msg.id} className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-end`}>

                {/* Avatar */}
                {msg.role === 'assistant' ? <BotAvatar size="sm" /> : <UserAvatar />}

                {/* Bubble */}
                {msg.role === 'assistant' ? (
                  /* Assistant — full-width dark card */
                  <div className="flex-1 min-w-0 rounded-2xl rounded-bl-sm bg-[#1a1740] border border-violet-900/30 px-4 py-3 shadow-md">
                    <div className="prose prose-sm max-w-none prose-invert prose-p:text-violet-100 prose-p:leading-relaxed prose-li:text-violet-100">
                      <Streamdown parseIncompleteMarkdown isAnimating={!!msg.streaming}>
                        {msg.content || (msg.streaming ? '▋' : '')}
                      </Streamdown>
                    </div>
                    <p className="text-[10px] text-violet-400/50 mt-2 leading-none">{msg.ts}</p>
                  </div>
                ) : (
                  /* User — pill bubble */
                  <div className="max-w-[75%] flex flex-col items-end gap-1">
                    <div className="rounded-2xl rounded-br-sm bg-gradient-to-br from-violet-600 to-purple-700 px-4 py-2.5 shadow-lg shadow-violet-900/30">
                      <p className="text-sm text-white whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                    </div>
                    <div className="flex items-center gap-1 px-1">
                      <p className="text-[10px] text-violet-400/50">{msg.ts}</p>
                      {/* double-tick delivered indicator */}
                      <svg width="14" height="8" viewBox="0 0 14 8" className="text-violet-400/60" fill="currentColor">
                        <path d="M1 4l3 3 5-6M5 4l3 3 5-6" stroke="currentColor" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}

          <div ref={bottomRef} />
        </div>

        {/* ── Quick chips (shown when there are messages) ──────────────────── */}
        {messages.length > 0 && (
          <div className="shrink-0 px-3 py-2 flex gap-2 overflow-x-auto scrollbar-none bg-[#0d0b2e] border-t border-white/5">
            {QUICK_CHIPS.map(chip => (
              <button
                key={chip.q}
                onClick={() => sendMessage(chip.q)}
                disabled={isStreaming}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-violet-500/30 bg-violet-900/30 hover:bg-violet-800/40 hover:border-violet-400/50 transition-all whitespace-nowrap disabled:opacity-40 shrink-0"
              >
                <chip.icon className="h-3.5 w-3.5 text-violet-400" />
                <span className="text-xs text-violet-200/80">{chip.label.replace('\n', ' ')}</span>
              </button>
            ))}
          </div>
        )}

        {/* ── Input bar ────────────────────────────────────────────────────── */}
        <div className="shrink-0 px-3 pt-2 pb-3 bg-[#0d0b2e]">
          <form
            onSubmit={e => { e.preventDefault(); sendMessage(input); }}
            className="flex items-center gap-2 bg-[#1a1740] border border-violet-700/40 rounded-full px-3 py-1.5 shadow-inner"
          >
            {/* Sparkle icon — left side */}
            <div className="h-8 w-8 shrink-0 rounded-full bg-violet-700/50 flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-violet-300" />
            </div>

            {/* Text input */}
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask your career coach anything..."
              disabled={isStreaming}
              className="flex-1 min-w-0 bg-transparent text-sm text-violet-100 placeholder:text-violet-400/50 outline-none py-1.5 disabled:opacity-50"
            />

            {/* Send / Stop */}
            {isStreaming ? (
              <button
                type="button"
                onClick={handleStop}
                className="h-9 w-9 shrink-0 rounded-full bg-violet-700 flex items-center justify-center hover:bg-violet-600 transition-colors"
              >
                <StopCircle className="h-4 w-4 text-white" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="h-9 w-9 shrink-0 rounded-full bg-violet-600 flex items-center justify-center hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <Send className="h-4 w-4 text-white" />
              </button>
            )}
          </form>

          {/* Disclaimer */}
          <p className="text-[10px] text-violet-400/40 text-center mt-2 leading-tight px-2">
            AI responses may not always be accurate. Use judgment when applying advice.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}

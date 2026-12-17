import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Bot, Send, Sparkles, User } from 'lucide-react';
import { AI_PRESETS, type PortfolioProfile } from '../../data/profile';

interface AboutViewProps {
  profile: PortfolioProfile;
  onInteract?: () => void;
}

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
}

interface ChatApiResponse {
  reply?: string;
  error?: string;
}

export function AboutView({ profile, onInteract }: AboutViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Hey! I'm ${profile.name.split(' ')[0]}'s portfolio assistant powered by Gemini + Cloudflare D1. Ask me about his projects, experience, or availability.`,
    },
  ]);
  const [draft, setDraft] = useState('');
  const [thinking, setThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, thinking]);

  const askQuestion = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || thinking) return;

    onInteract?.();
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setDraft('');
    setThinking(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message: trimmed }),
      });
      const payload = (await response.json()) as ChatApiResponse;

      if (!response.ok || !payload.reply) {
        throw new Error(payload.error || 'AI service unavailable');
      }

      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', text: payload.reply! },
      ]);
    } catch (err) {
      const detail = err instanceof Error ? err.message : 'Network error';
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: `Could not reach /api/chat (${detail}). You can still reach Raghav at ${profile.email}.`,
        },
      ]);
    } finally {
      setThinking(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void askQuestion(draft);
  };

  return (
    <section className="os-window-active w-full max-w-5xl overflow-hidden rounded-os shadow-os">
      {/* OS Window Titlebar */}
      <div className="flex h-9 items-center justify-between border-b border-black/40 bg-dusk-titlebar px-3.5">
        <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.06em] text-dusk-inkText">
          <Sparkles className="h-3.5 w-3.5 text-dusk-pink" />
          <span>desk://about.crt</span>
        </div>

        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#3b3b50]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#3b3b50]" />
          <span className="h-2.5 w-2.5 rounded-full bg-dusk-pink/80" />
        </div>
      </div>

      {/* Split View */}
      <div className="grid grid-cols-1 gap-4 bg-dusk-surface/90 p-4 sm:p-6 lg:grid-cols-[1.05fr_1fr]">
        {/* Left: Bio & Stack */}
        <div className="flex flex-col justify-between rounded-md border border-white/10 bg-dusk-terminal/85 p-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-dusk-pink">
              // 03 about
            </p>
            <h1 className="mt-2 font-sans text-2xl font-bold tracking-[-0.03em] text-dusk-text sm:text-3xl">
              {profile.name}
            </h1>
            <p className="mt-1 font-mono text-xs text-dusk-amber">
              {profile.domain} · {profile.location}
            </p>

            <p className="mt-4 text-sm font-medium leading-relaxed text-dusk-inkText sm:text-base">
              {profile.headline}
            </p>

            <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-dusk-muted">
              {profile.bio.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div className="mt-6 border-t border-white/10 pt-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-dusk-dim">
              core toolkit
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {profile.coreStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded border border-white/10 bg-dusk-surface px-2.5 py-1 font-mono text-[11px] text-dusk-teal"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Ask Raghav's AI Chat Panel */}
        <div className="flex h-[420px] flex-col overflow-hidden rounded-md border border-dusk-pink/25 bg-[#0b0d15]">
          <div className="flex items-center justify-between border-b border-white/10 bg-dusk-panel/90 px-4 py-2.5">
            <div className="flex items-center gap-2 font-mono text-xs text-dusk-text">
              <Bot className="h-4 w-4 text-dusk-pink" />
              <span>Ask Raghav&apos;s AI</span>
            </div>
            <span className="rounded bg-dusk-pink/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-dusk-pink">
              gemini · d1
            </span>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto p-4 text-sm"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.role === 'assistant' && (
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-dusk-pink/15 text-dusk-pink">
                    <Bot className="h-3.5 w-3.5" />
                  </span>
                )}
                <div
                  className={`max-w-[85%] rounded-lg px-3 py-2 text-[13px] leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-dusk-pink font-medium text-dusk-pinkInk'
                      : 'border border-white/10 bg-dusk-surface text-dusk-inkText'
                  }`}
                >
                  {msg.text}
                </div>
                {msg.role === 'user' && (
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-dusk-muted">
                    <User className="h-3.5 w-3.5" />
                  </span>
                )}
              </div>
            ))}

            {thinking && (
              <div className="flex items-center gap-2 font-mono text-[11px] text-dusk-dim">
                <Bot className="h-3.5 w-3.5 text-dusk-pink" />
                <span>querying gemini...</span>
              </div>
            )}
          </div>

          {/* Quick Prompt Chips */}
          <div className="flex flex-wrap gap-1.5 border-t border-white/10 bg-dusk-terminal/80 px-3 py-2">
            {AI_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => void askQuestion(preset.query)}
                className="rounded border border-white/10 bg-dusk-surface px-2 py-1 font-mono text-[10px] text-dusk-muted transition hover:border-dusk-pink/50 hover:text-dusk-pink"
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Input Form */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-white/10 bg-dusk-panel/80 p-2.5"
          >
            <input
              id="ask-raghav-input"
              name="ask-raghav-input"
              type="text"
              maxLength={500}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ask about projects, stack, or availability..."
              aria-label="Ask Raghav's AI"
              className="flex-1 rounded border border-white/10 bg-dusk-terminal px-3 py-2 font-sans text-xs text-dusk-text placeholder:text-dusk-dim focus:border-dusk-pink/60 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!draft.trim() || thinking}
              aria-label="Send message"
              className="crt-pill flex h-8 w-8 shrink-0 items-center justify-center rounded text-dusk-pinkInk transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AI_PRESETS, type PortfolioProfile } from '../../data/profile';
import { loadAvatarImage, renderBinaryPortraitToCanvas } from '../../utils/binaryPortrait';

interface AboutViewProps {
  profile: PortfolioProfile;
  embedded3d?: boolean;
  onInteract?: () => void;
}

type RobotTab = 'chat' | 'about';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
}

interface ChatApiResponse {
  reply?: string;
  error?: string;
}

export function AboutView({ profile, embedded3d = false, onInteract }: AboutViewProps) {
  const [tab, setTab] = useState<RobotTab>('chat');
  const firstName = profile.name.split(' ')[0] || 'Raghav';
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Hey, I'm ${firstName}'s AI, the one that doesn't sleep. Ask me anything about him, and if you want the real ${firstName}, check his phone.`,
    },
  ]);
  const [draft, setDraft] = useState('');
  const [thinking, setThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const binaryCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        const greeting = `Hey, I'm ${firstName}'s AI, the one that doesn't sleep. Ask me anything about him, and if you want the real ${firstName}, check his phone.`;
        if (prev[0].text === greeting) return prev;
        return [{ ...prev[0], text: greeting }];
      }
      return prev;
    });
  }, [firstName]);

  useEffect(() => {
    const canvas = binaryCanvasRef.current;
    if (!canvas) return;
    let active = true;
    void loadAvatarImage()
      .then((img) => {
        if (!active) return;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          renderBinaryPortraitToCanvas(ctx, img, canvas.width, canvas.height, 40, 30);
        }
      })
      .catch(() => {
        // Ignore if avatar image unavailable
      });
    return () => {
      active = false;
    };
  }, [tab]);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        const greeting = `Hey, I'm ${firstName}'s AI, the one that doesn't sleep. Ask me anything about him, and if you want the real ${firstName}, check his phone.`;
        if (prev[0].text === greeting) return prev;
        return [{ ...prev[0], text: greeting }];
      }
      return prev;
    });
  }, [firstName]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, thinking, tab]);

  const askQuestion = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || thinking) return;

    onInteract?.();
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: trimmed },
    ]);
    setDraft('');
    setThinking(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ message: trimmed }),
      });

      const rawText = await response.text();
      let payload: ChatApiResponse | null = null;
      if (rawText) {
        try {
          payload = JSON.parse(rawText) as ChatApiResponse;
        } catch {
          payload = null;
        }
      }

      if (!payload) {
        throw new Error(`Invalid response from /api/chat (HTTP ${response.status})`);
      }

      if (!response.ok || !payload.reply) {
        throw new Error(payload.error || `AI service unavailable (HTTP ${response.status})`);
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
          text: `Could not reach /api/chat (${detail}). Check his phone tab or email ${profile.email}.`,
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

  const crtScreen = (
    <div
      className={`relative flex flex-col overflow-hidden bg-dusk-pink px-4 py-4 text-dusk-screenInk sm:px-7 sm:py-5 ${
        embedded3d ? 'h-full w-full rounded-[12px]' : 'min-h-[430px] rounded-[16px] sm:h-[465px]'
      }`}
      style={{
        backgroundImage:
          'repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 1px, transparent 1px, transparent 3px)',
      }}
    >
          {/* Robot Binary Face Portrait + Eyes */}
          <div className="flex items-center justify-center gap-4 pt-1">
            <canvas
              ref={binaryCanvasRef}
              width={112}
              height={76}
              aria-label="Raghav binary robot portrait"
              className="h-[52px] w-[76px] rounded-[8px] border-2 border-dusk-screenInk bg-[#080a10] shadow-sm"
            />
          </div>

          {/* CHAT / ABOUT Pill Switcher */}
          <div className="mt-3 flex justify-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em]">
            {(['chat', 'about'] as const).map((item) => {
              const active = tab === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    onInteract?.();
                    setTab(item);
                  }}
                  className={`min-h-[38px] rounded-full border border-dusk-screenInk px-5 py-1.5 transition sm:min-h-0 sm:px-4 sm:py-1 ${
                    active
                      ? 'bg-dusk-screenInk font-bold text-dusk-pink'
                      : 'bg-transparent text-dusk-screenInk hover:bg-dusk-screenInk/10'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>

          {tab === 'chat' ? (
            <div className="mt-4 flex min-h-0 flex-1 flex-col justify-end">
              {/* Scrollable Speech Bubbles */}
              <div
                ref={scrollRef}
                className="max-h-[260px] flex-1 space-y-2.5 overflow-y-auto pr-1 text-[13px] leading-relaxed sm:max-h-none"
              >
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] px-3.5 py-2.5 ${
                        msg.role === 'user'
                          ? 'rounded-[12px] rounded-br-[3px] bg-dusk-screenInk text-dusk-text'
                          : 'rounded-[12px] rounded-bl-[3px] bg-[#ffd3df] text-dusk-screenInk'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}

                {thinking && (
                  <div className="inline-block rounded-[12px] rounded-bl-[3px] bg-[#ffd3df] px-3.5 py-2 font-mono text-[11px] text-dusk-screenInk">
                    thinking...
                  </div>
                )}
              </div>

              {/* Quick Prompt Chips */}
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {AI_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => void askQuestion(preset.query)}
                    className="min-h-[34px] rounded-full border border-dusk-screenInk/50 bg-[#ffd3df]/65 px-3 py-1 font-mono text-[11px] text-dusk-screenInk transition hover:bg-dusk-screenInk hover:text-dusk-pink sm:min-h-0 sm:px-2.5 sm:py-0.5 sm:text-[10px]"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Input Row */}
              <form onSubmit={handleSubmit} className="mt-2.5 flex items-center gap-2">
                <input
                  id="ask-raghav-input"
                  name="ask-raghav-input"
                  type="text"
                  maxLength={500}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Type a message"
                  aria-label="Ask Raghav's AI"
                  className="min-h-[44px] flex-1 rounded-[10px] border border-dusk-screenInk bg-dusk-screenInk px-3.5 py-2.5 font-sans text-sm text-dusk-text placeholder:text-[#9a94b0] focus:outline-none sm:min-h-0 sm:text-xs"
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || thinking}
                  className="min-h-[44px] rounded-[10px] bg-[#f4e7e2] px-4 py-2.5 font-sans text-xs font-bold text-dusk-screenInk transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-0"
                >
                  Send
                </button>
              </form>
            </div>
          ) : (
            <div className="mt-4 flex-1 space-y-3 sm:overflow-y-auto sm:pr-1">
              <p className="font-sans text-base font-bold leading-snug text-dusk-screenInk sm:text-lg">
                {profile.headline}
              </p>

              <div className="space-y-2.5 text-[13px] leading-relaxed text-dusk-screenInk/90">
                {profile.bio.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>

              <div className="pt-2">
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-dusk-screenInk/75">
                  Core Toolkit
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {profile.coreStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md bg-dusk-screenInk px-2.5 py-1 font-mono text-[10px] text-dusk-pink"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
    </div>
  );

  if (embedded3d) {
    return crtScreen;
  }

  return (
    <section className="w-full max-w-[660px]">
      {/* Dark Robot CRT Head Bezel */}
      <div className="rounded-[26px] border-2 border-[#2c3044] bg-[#1e2233] p-4 shadow-[0_26px_70px_rgba(0,0,0,0.85)] sm:p-6">
        {crtScreen}
      </div>
    </section>
  );
}

import { useState, type FormEvent } from 'react';
import { ArrowLeft, Lock, Terminal } from 'lucide-react';
import { adminRequest } from './adminApi';

interface AdminLoginProps {
  onSuccess: () => void;
}

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!password || submitting) return;

    setSubmitting(true);
    setError(null);
    try {
      await adminRequest('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify({ password }),
      });
      setPassword('');
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="os-window-active w-full max-w-md overflow-hidden rounded-os shadow-os">
        <div className="flex h-9 items-center justify-between border-b border-black/40 bg-dusk-titlebar px-3.5">
          <div className="flex items-center gap-2 font-mono text-[11px] text-dusk-inkText">
            <Terminal className="h-3.5 w-3.5 text-dusk-pink" />
            <span>admin://raghavgupta.tech/login</span>
          </div>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#3b3b50]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#3b3b50]" />
            <span className="h-2.5 w-2.5 rounded-full bg-dusk-pink/80" />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 bg-dusk-terminal/95 p-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-dusk-pink">
              // restricted workspace
            </p>
            <h1 className="mt-1 font-sans text-2xl font-bold tracking-[-0.02em] text-dusk-text">
              Portfolio Admin
            </h1>
            <p className="mt-1 text-xs text-dusk-muted">
              Enter your Cloudflare <code className="text-dusk-amber">ADMIN_PASSWORD</code> to
              manage D1 projects, experience, and bio.
            </p>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.12em] text-dusk-dim"
            >
              Admin Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-dusk-dim" />
              <input
                id="admin-password"
                name="admin-password"
                type="password"
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded border border-white/15 bg-dusk-surface py-2.5 pl-9 pr-3 font-mono text-xs text-dusk-text placeholder:text-dusk-dim focus:border-dusk-pink/70 focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="rounded border border-red-400/30 bg-red-500/10 px-3 py-2 font-mono text-xs text-red-300">
              {error}
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-1">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] text-dusk-muted transition hover:text-dusk-pink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>View Live Site</span>
            </a>

            <button
              type="submit"
              disabled={!password || submitting}
              className="crt-pill rounded-hud px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.08em] text-dusk-pinkInk shadow-pill transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {submitting ? 'Verifying...' : 'Unlock'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


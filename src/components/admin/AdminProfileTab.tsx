import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { adminRequest, type NotifyFn } from './adminApi';

interface AdminProfileTabProps {
  notify: NotifyFn;
}

const DEFAULT_FIELDS: Record<string, string> = {
  name: '',
  handle: '',
  domain: '',
  location: '',
  headline: '',
  bio: '',
  email: '',
  github_url: '',
  linkedin_url: '',
  resume_url: '',
  core_stack_json: '[]',
  ai_context: '',
};

export function AdminProfileTab({ notify }: AdminProfileTabProps) {
  const [fields, setFields] = useState<Record<string, string>>(DEFAULT_FIELDS);
  const [stackText, setStackText] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminRequest<{ profile: Record<string, string> }>(
        '/api/admin/profile'
      );
      const merged = { ...DEFAULT_FIELDS, ...data.profile };
      setFields(merged);

      try {
        const parsed: unknown = JSON.parse(merged.core_stack_json);
        if (Array.isArray(parsed)) {
          setStackText(parsed.filter((s): s is string => typeof s === 'string').join(', '));
        }
      } catch {
        setStackText('');
      }
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);

    const stackArray = stackText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      ...fields,
      core_stack_json: JSON.stringify(stackArray),
    };

    try {
      await adminRequest('/api/admin/profile', {
        method: 'PUT',
        body: JSON.stringify({ profile: payload }),
      });
      notify('success', 'Profile & AI context saved to D1');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-md border border-white/10 bg-dusk-terminal/85 p-6 font-mono text-xs text-dusk-dim">
        loading profile from d1...
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSave}
      className="space-y-4 rounded-md border border-white/10 bg-dusk-terminal/85 p-4 sm:p-6"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ['name', 'Name'],
          ['handle', 'Handle'],
          ['domain', 'Domain'],
          ['location', 'Location'],
        ].map(([key, label]) => (
          <label key={key} className="block space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-dusk-dim">
              {label}
            </span>
            <input
              value={fields[key] ?? ''}
              onChange={(e) => setFields((f) => ({ ...f, [key]: e.target.value }))}
              className="w-full rounded border border-white/10 bg-dusk-surface px-3 py-2 text-xs text-dusk-text focus:border-dusk-pink/60 focus:outline-none"
            />
          </label>
        ))}
      </div>

      <label className="block space-y-1">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-dusk-dim">
          Headline
        </span>
        <input
          value={fields.headline ?? ''}
          onChange={(e) => setFields((f) => ({ ...f, headline: e.target.value }))}
          className="w-full rounded border border-white/10 bg-dusk-surface px-3 py-2 text-xs text-dusk-text focus:border-dusk-pink/60 focus:outline-none"
        />
      </label>

      <label className="block space-y-1">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-dusk-dim">
          Bio (separate paragraphs with a newline)
        </span>
        <textarea
          rows={4}
          value={fields.bio ?? ''}
          onChange={(e) => setFields((f) => ({ ...f, bio: e.target.value }))}
          className="w-full rounded border border-white/10 bg-dusk-surface px-3 py-2 text-xs text-dusk-text focus:border-dusk-pink/60 focus:outline-none"
        />
      </label>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {[
          ['email', 'Email'],
          ['resume_url', 'Resume / CV URL'],
          ['github_url', 'GitHub URL'],
          ['linkedin_url', 'LinkedIn URL'],
        ].map(([key, label]) => (
          <label key={key} className="block space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-dusk-dim">
              {label}
            </span>
            <input
              value={fields[key] ?? ''}
              onChange={(e) => setFields((f) => ({ ...f, [key]: e.target.value }))}
              className="w-full rounded border border-white/10 bg-dusk-surface px-3 py-2 font-mono text-xs text-dusk-text focus:border-dusk-pink/60 focus:outline-none"
            />
          </label>
        ))}
      </div>

      <label className="block space-y-1">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-dusk-dim">
          Core Toolkit (comma-separated)
        </span>
        <input
          value={stackText}
          onChange={(e) => setStackText(e.target.value)}
          className="w-full rounded border border-white/10 bg-dusk-surface px-3 py-2 font-mono text-xs text-dusk-teal focus:border-dusk-pink/60 focus:outline-none"
        />
      </label>

      <label className="block space-y-1">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-dusk-dim">
          AI Assistant Context Instructions
        </span>
        <textarea
          rows={3}
          value={fields.ai_context ?? ''}
          onChange={(e) => setFields((f) => ({ ...f, ai_context: e.target.value }))}
          className="w-full rounded border border-white/10 bg-dusk-surface px-3 py-2 text-xs text-dusk-text focus:border-dusk-pink/60 focus:outline-none"
        />
      </label>

      <div className="flex justify-end border-t border-white/10 pt-3">
        <button
          type="submit"
          disabled={saving}
          className="crt-pill inline-flex items-center gap-2 rounded-hud px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.08em] text-dusk-pinkInk shadow-pill transition hover:brightness-105 disabled:opacity-40"
        >
          <Save className="h-3.5 w-3.5" />
          <span>{saving ? 'Saving...' : 'Save Profile'}</span>
        </button>
      </div>
    </form>
  );
}


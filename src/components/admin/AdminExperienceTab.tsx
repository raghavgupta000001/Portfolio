import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Plus, Save, Trash2, X } from 'lucide-react';
import { adminRequest, type AdminExperience, type NotifyFn } from './adminApi';

interface AdminExperienceTabProps {
  notify: NotifyFn;
}

interface ExperienceFormState {
  id: number | null;
  role: string;
  organization: string;
  category: 'work' | 'responsibility';
  startDate: string;
  endDate: string;
  highlights: string[];
  sortOrder: number;
}

const EMPTY_FORM: ExperienceFormState = {
  id: null,
  role: '',
  organization: '',
  category: 'work',
  startDate: '',
  endDate: '',
  highlights: [''],
  sortOrder: 0,
};

function toFormState(entry: AdminExperience): ExperienceFormState {
  return {
    id: entry.id,
    role: entry.role,
    organization: entry.organization,
    category: entry.category,
    startDate: entry.startDate,
    endDate: entry.endDate,
    highlights: entry.highlights.length > 0 ? entry.highlights : [''],
    sortOrder: entry.sortOrder,
  };
}

export function AdminExperienceTab({ notify }: AdminExperienceTabProps) {
  const [entries, setEntries] = useState<AdminExperience[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<ExperienceFormState>(EMPTY_FORM);
  const initializedRef = useRef(false);

  const loadEntries = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminRequest<{ experience: AdminExperience[] }>(
        '/api/admin/experience'
      );
      setEntries(data.experience);
      if (!initializedRef.current && data.experience.length > 0) {
        initializedRef.current = true;
        setForm(toFormState(data.experience[0]));
      }
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load experience');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void loadEntries();
  }, [loadEntries]);

  const startNew = () => {
    const maxOrder = entries.reduce((m, e) => Math.max(m, e.sortOrder), 0);
    setForm({ ...EMPTY_FORM, sortOrder: maxOrder + 1 });
  };

  const handleHighlightChange = (idx: number, val: string) => {
    setForm((prev) => ({
      ...prev,
      highlights: prev.highlights.map((h, i) => (i === idx ? val : h)),
    }));
  };

  const addHighlight = () => {
    setForm((prev) => ({ ...prev, highlights: [...prev.highlights, ''] }));
  };

  const removeHighlight = (idx: number) => {
    setForm((prev) => {
      const next = prev.highlights.filter((_, i) => i !== idx);
      return { ...prev, highlights: next.length > 0 ? next : [''] };
    });
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);

    const payload = {
      id: form.id ?? undefined,
      role: form.role.trim(),
      organization: form.organization.trim(),
      category: form.category,
      startDate: form.startDate.trim(),
      endDate: form.endDate.trim(),
      highlights: form.highlights.map((h) => h.trim()).filter(Boolean),
      sortOrder: Number(form.sortOrder) || 0,
    };

    try {
      const method = form.id ? 'PUT' : 'POST';
      const res = await adminRequest<{ entry: AdminExperience }>('/api/admin/experience', {
        method,
        body: JSON.stringify(payload),
      });
      notify('success', form.id ? `Updated "${res.entry.role}"` : `Added "${res.entry.role}"`);
      setForm(toFormState(res.entry));
      await loadEntries();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!form.id || saving) return;
    setSaving(true);
    try {
      await adminRequest(`/api/admin/experience?id=${form.id}`, { method: 'DELETE' });
      notify('success', `Deleted "${form.role}"`);
      setForm(EMPTY_FORM);
      await loadEntries();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[290px_1fr]">
      {/* Left: Entries List */}
      <div className="flex flex-col gap-2.5 rounded-md border border-white/10 bg-dusk-terminal/85 p-3.5">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-dusk-muted">
            Entries ({entries.length})
          </span>
          <button
            type="button"
            onClick={startNew}
            className="flex items-center gap-1 rounded bg-dusk-pink/15 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-dusk-pink transition hover:bg-dusk-pink/25"
          >
            <Plus className="h-3 w-3" />
            <span>New</span>
          </button>
        </div>

        {loading && entries.length === 0 ? (
          <p className="py-4 font-mono text-xs text-dusk-dim">loading from d1...</p>
        ) : (
          <div className="space-y-1.5">
            {entries.map((entry) => {
              const selected = form.id === entry.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setForm(toFormState(entry))}
                  className={`w-full rounded border px-2.5 py-2 text-left transition ${
                    selected
                      ? 'border-dusk-pink/60 bg-dusk-pink/10'
                      : 'border-white/10 bg-dusk-surface/60 hover:border-white/25'
                  }`}
                >
                  <div className="truncate font-sans text-sm font-semibold text-dusk-text">
                    {entry.role}
                  </div>
                  <div className="mt-0.5 flex items-center justify-between font-mono text-[10px]">
                    <span className="truncate text-dusk-dim">{entry.organization}</span>
                    <span
                      className={
                        entry.category === 'work' ? 'text-dusk-pink' : 'text-dusk-teal'
                      }
                    >
                      {entry.category}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Right: Editor */}
      <form
        onSubmit={handleSave}
        className="space-y-3.5 rounded-md border border-white/10 bg-dusk-terminal/85 p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-dusk-pink">
            {form.id ? `Editing #${form.id}` : 'New Experience / Responsibility'}
          </h2>

          {/* Category Toggle */}
          <div className="flex items-center gap-1 rounded border border-white/10 bg-dusk-surface p-0.5 font-mono text-[10px] uppercase">
            {(['work', 'responsibility'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setForm((f) => ({ ...f, category: cat }))}
                className={`rounded px-2.5 py-1 transition ${
                  form.category === cat
                    ? 'bg-dusk-pink font-bold text-dusk-pinkInk'
                    : 'text-dusk-muted hover:text-dusk-text'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-dusk-dim">
              Role *
            </span>
            <input
              required
              value={form.role}
              onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
              className="w-full rounded border border-white/10 bg-dusk-surface px-3 py-2 text-xs text-dusk-text focus:border-dusk-pink/60 focus:outline-none"
            />
          </label>
          <label className="block space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-dusk-dim">
              Organization *
            </span>
            <input
              required
              value={form.organization}
              onChange={(e) => setForm((f) => ({ ...f, organization: e.target.value }))}
              className="w-full rounded border border-white/10 bg-dusk-surface px-3 py-2 text-xs text-dusk-text focus:border-dusk-pink/60 focus:outline-none"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="block space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-dusk-dim">
              Start Date *
            </span>
            <input
              required
              value={form.startDate}
              onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
              placeholder="2025"
              className="w-full rounded border border-white/10 bg-dusk-surface px-3 py-2 font-mono text-xs text-dusk-text focus:border-dusk-pink/60 focus:outline-none"
            />
          </label>
          <label className="block space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-dusk-dim">
              End Date *
            </span>
            <input
              required
              value={form.endDate}
              onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
              placeholder="Present"
              className="w-full rounded border border-white/10 bg-dusk-surface px-3 py-2 font-mono text-xs text-dusk-text focus:border-dusk-pink/60 focus:outline-none"
            />
          </label>
          <label className="block space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-dusk-dim">
              Sort Order
            </span>
            <input
              type="number"
              value={form.sortOrder}
              onChange={(e) =>
                setForm((f) => ({ ...f, sortOrder: Number(e.target.value) || 0 }))
              }
              className="w-full rounded border border-white/10 bg-dusk-surface px-3 py-2 font-mono text-xs text-dusk-text focus:border-dusk-pink/60 focus:outline-none"
            />
          </label>
        </div>

        {/* Bullet Highlights */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-dusk-dim">
              Bullet Highlights
            </span>
            <button
              type="button"
              onClick={addHighlight}
              className="inline-flex items-center gap-1 rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] text-dusk-teal hover:bg-white/15"
            >
              <Plus className="h-3 w-3" />
              <span>Add Bullet</span>
            </button>
          </div>

          <div className="space-y-2">
            {form.highlights.map((bullet, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  value={bullet}
                  onChange={(e) => handleHighlightChange(idx, e.target.value)}
                  placeholder="Shipped feature X resulting in Y..."
                  className="flex-1 rounded border border-white/10 bg-dusk-surface px-3 py-2 text-xs text-dusk-text focus:border-dusk-pink/60 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => removeHighlight(idx)}
                  aria-label="Remove bullet"
                  className="rounded border border-white/10 p-2 text-dusk-dim hover:border-red-400/40 hover:text-red-300"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
          {form.id ? (
            <button
              type="button"
              onClick={() => void handleDelete()}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded border border-red-400/30 bg-red-500/10 px-3 py-2 font-mono text-xs text-red-300 transition hover:bg-red-500/20 disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          ) : (
            <span />
          )}

          <button
            type="submit"
            disabled={saving}
            className="crt-pill inline-flex items-center gap-2 rounded-hud px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.08em] text-dusk-pinkInk shadow-pill transition hover:brightness-105 disabled:opacity-40"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? 'Saving...' : form.id ? 'Save Changes' : 'Add Entry'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}


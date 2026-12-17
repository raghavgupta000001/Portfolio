import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Save, Trash2 } from 'lucide-react';
import { adminRequest, type AdminProject, type NotifyFn } from './adminApi';

interface AdminProjectsTabProps {
  notify: NotifyFn;
}

interface ProjectFormState {
  id: number | null;
  slug: string;
  title: string;
  tagline: string;
  whyBuilt: string;
  whatItDoes: string;
  howBuilt: string;
  decisions: string;
  dependenciesText: string;
  githubUrl: string;
  demoVideoUrl: string;
  sortOrder: number;
  isPublished: boolean;
}

const EMPTY_FORM: ProjectFormState = {
  id: null,
  slug: '',
  title: '',
  tagline: '',
  whyBuilt: '',
  whatItDoes: '',
  howBuilt: '',
  decisions: '',
  dependenciesText: 'typescript, react',
  githubUrl: 'https://github.com/raghavgupta000001/',
  demoVideoUrl: '',
  sortOrder: 0,
  isPublished: true,
};

function toFormState(project: AdminProject): ProjectFormState {
  return {
    id: project.id,
    slug: project.slug,
    title: project.title,
    tagline: project.tagline,
    whyBuilt: project.whyBuilt,
    whatItDoes: project.whatItDoes,
    howBuilt: project.howBuilt,
    decisions: project.decisions,
    dependenciesText: project.dependencies.join(', '),
    githubUrl: project.githubUrl,
    demoVideoUrl: project.demoVideoUrl ?? '',
    sortOrder: project.sortOrder,
    isPublished: project.isPublished,
  };
}

export function AdminProjectsTab({ notify }: AdminProjectsTabProps) {
  const [projects, setProjects] = useState<AdminProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<ProjectFormState>(EMPTY_FORM);
  const initializedRef = useRef(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminRequest<{ projects: AdminProject[] }>('/api/admin/projects');
      setProjects(data.projects);
      if (!initializedRef.current && data.projects.length > 0) {
        initializedRef.current = true;
        setForm(toFormState(data.projects[0]));
      }
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const startNew = () => {
    const maxOrder = projects.reduce((m, p) => Math.max(m, p.sortOrder), 0);
    setForm({ ...EMPTY_FORM, sortOrder: maxOrder + 1 });
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);

    const payload = {
      id: form.id ?? undefined,
      slug: form.slug.trim(),
      title: form.title.trim(),
      tagline: form.tagline.trim(),
      whyBuilt: form.whyBuilt.trim(),
      whatItDoes: form.whatItDoes.trim(),
      howBuilt: form.howBuilt.trim(),
      decisions: form.decisions.trim(),
      dependencies: form.dependenciesText
        .split(',')
        .map((d) => d.trim())
        .filter(Boolean),
      githubUrl: form.githubUrl.trim(),
      demoVideoUrl: form.demoVideoUrl.trim() || null,
      sortOrder: Number(form.sortOrder) || 0,
      isPublished: form.isPublished,
    };

    try {
      const method = form.id ? 'PUT' : 'POST';
      const res = await adminRequest<{ project: AdminProject }>('/api/admin/projects', {
        method,
        body: JSON.stringify(payload),
      });
      notify('success', form.id ? `Updated "${res.project.title}"` : `Created "${res.project.title}"`);
      setForm(toFormState(res.project));
      await loadProjects();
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
      await adminRequest(`/api/admin/projects?id=${form.id}`, { method: 'DELETE' });
      notify('success', `Deleted "${form.title}"`);
      setForm(EMPTY_FORM);
      await loadProjects();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (project: AdminProject) => {
    try {
      const res = await adminRequest<{ project: AdminProject }>('/api/admin/projects', {
        method: 'PUT',
        body: JSON.stringify({ ...project, isPublished: !project.isPublished }),
      });
      setProjects((prev) => prev.map((p) => (p.id === project.id ? res.project : p)));
      if (form.id === project.id) {
        setForm(toFormState(res.project));
      }
      notify(
        'success',
        `${res.project.title} marked as ${res.project.isPublished ? 'published' : 'draft'}`
      );
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to toggle visibility');
    }
  };

  const handleReorder = async (index: number, delta: -1 | 1) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= projects.length) return;

    const a = projects[index];
    const b = projects[targetIdx];
    const orderA = b.sortOrder === a.sortOrder ? targetIdx + 1 : b.sortOrder;
    const orderB = b.sortOrder === a.sortOrder ? index + 1 : a.sortOrder;

    try {
      await Promise.all([
        adminRequest('/api/admin/projects', {
          method: 'PUT',
          body: JSON.stringify({ ...a, sortOrder: orderA }),
        }),
        adminRequest('/api/admin/projects', {
          method: 'PUT',
          body: JSON.stringify({ ...b, sortOrder: orderB }),
        }),
      ]);
      notify('success', `Reordered "${a.title}"`);
      await loadProjects();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Reorder failed');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[290px_1fr]">
      {/* Left: Project List */}
      <div className="flex flex-col gap-2.5 rounded-md border border-white/10 bg-dusk-terminal/85 p-3.5">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-dusk-muted">
            Projects ({projects.length})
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

        {loading && projects.length === 0 ? (
          <p className="py-4 font-mono text-xs text-dusk-dim">loading from d1...</p>
        ) : (
          <div className="space-y-1.5">
            {projects.map((proj, idx) => {
              const selected = form.id === proj.id;
              return (
                <div
                  key={proj.id}
                  className={`flex items-center justify-between gap-2 rounded border px-2.5 py-2 transition ${
                    selected
                      ? 'border-dusk-pink/60 bg-dusk-pink/10'
                      : 'border-white/10 bg-dusk-surface/60 hover:border-white/25'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setForm(toFormState(proj))}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="truncate font-sans text-sm font-semibold text-dusk-text">
                      {proj.title}
                    </div>
                    <div className="flex items-center gap-1.5 font-mono text-[10px] text-dusk-dim">
                      <span className="truncate">/{proj.slug}</span>
                      <span>·</span>
                      <span className={proj.isPublished ? 'text-[#39ff88]' : 'text-dusk-amber'}>
                        {proj.isPublished ? 'live' : 'draft'}
                      </span>
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => void handleTogglePublished(proj)}
                      title={proj.isPublished ? 'Set to Draft' : 'Publish'}
                      className="rounded p-1 text-dusk-muted hover:bg-white/10 hover:text-dusk-pink"
                    >
                      {proj.isPublished ? (
                        <Eye className="h-3.5 w-3.5 text-[#39ff88]" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5 text-dusk-amber" />
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => void handleReorder(idx, -1)}
                      title="Move up"
                      className="rounded p-1 text-dusk-muted hover:bg-white/10 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === projects.length - 1}
                      onClick={() => void handleReorder(idx, 1)}
                      title="Move down"
                      className="rounded p-1 text-dusk-muted hover:bg-white/10 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Right: Project Editor Form */}
      <form
        onSubmit={handleSave}
        className="space-y-3.5 rounded-md border border-white/10 bg-dusk-terminal/85 p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-dusk-pink">
            {form.id ? `Editing #${form.id} · ${form.slug}` : 'New Project'}
          </h2>

          <label className="flex cursor-pointer items-center gap-2 font-mono text-[11px] text-dusk-inkText">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))}
              className="accent-dusk-pink"
            />
            <span>{form.isPublished ? 'Published' : 'Draft'}</span>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="block space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-dusk-dim">
              Title *
            </span>
            <input
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="w-full rounded border border-white/10 bg-dusk-surface px-3 py-2 text-xs text-dusk-text focus:border-dusk-pink/60 focus:outline-none"
            />
          </label>
          <label className="block space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-dusk-dim">
              Slug *
            </span>
            <input
              required
              value={form.slug}
              onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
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

        <label className="block space-y-1">
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-dusk-dim">
            Tagline *
          </span>
          <input
            required
            value={form.tagline}
            onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))}
            className="w-full rounded border border-white/10 bg-dusk-surface px-3 py-2 text-xs text-dusk-text focus:border-dusk-pink/60 focus:outline-none"
          />
        </label>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-dusk-dim">
              Why I built it
            </span>
            <textarea
              rows={3}
              value={form.whyBuilt}
              onChange={(e) => setForm((f) => ({ ...f, whyBuilt: e.target.value }))}
              className="w-full rounded border border-white/10 bg-dusk-surface px-3 py-2 text-xs text-dusk-text focus:border-dusk-pink/60 focus:outline-none"
            />
          </label>
          <label className="block space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-dusk-dim">
              What it does
            </span>
            <textarea
              rows={3}
              value={form.whatItDoes}
              onChange={(e) => setForm((f) => ({ ...f, whatItDoes: e.target.value }))}
              className="w-full rounded border border-white/10 bg-dusk-surface px-3 py-2 text-xs text-dusk-text focus:border-dusk-pink/60 focus:outline-none"
            />
          </label>
          <label className="block space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-dusk-dim">
              How it&apos;s built
            </span>
            <textarea
              rows={3}
              value={form.howBuilt}
              onChange={(e) => setForm((f) => ({ ...f, howBuilt: e.target.value }))}
              className="w-full rounded border border-white/10 bg-dusk-surface px-3 py-2 text-xs text-dusk-text focus:border-dusk-pink/60 focus:outline-none"
            />
          </label>
          <label className="block space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-dusk-dim">
              Decisions worth noting
            </span>
            <textarea
              rows={3}
              value={form.decisions}
              onChange={(e) => setForm((f) => ({ ...f, decisions: e.target.value }))}
              className="w-full rounded border border-white/10 bg-dusk-surface px-3 py-2 text-xs text-dusk-text focus:border-dusk-pink/60 focus:outline-none"
            />
          </label>
        </div>

        <label className="block space-y-1">
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-dusk-dim">
            Dependencies (comma-separated)
          </span>
          <input
            value={form.dependenciesText}
            onChange={(e) => setForm((f) => ({ ...f, dependenciesText: e.target.value }))}
            placeholder="typescript, react, tailwindcss"
            className="w-full rounded border border-white/10 bg-dusk-surface px-3 py-2 font-mono text-xs text-dusk-teal focus:border-dusk-pink/60 focus:outline-none"
          />
        </label>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-dusk-dim">
              GitHub URL *
            </span>
            <input
              required
              type="url"
              value={form.githubUrl}
              onChange={(e) => setForm((f) => ({ ...f, githubUrl: e.target.value }))}
              className="w-full rounded border border-white/10 bg-dusk-surface px-3 py-2 font-mono text-xs text-dusk-text focus:border-dusk-pink/60 focus:outline-none"
            />
          </label>
          <label className="block space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-dusk-dim">
              Demo Video URL (.mp4 optional)
            </span>
            <input
              value={form.demoVideoUrl}
              onChange={(e) => setForm((f) => ({ ...f, demoVideoUrl: e.target.value }))}
              placeholder="/demos/traceops99.mp4"
              className="w-full rounded border border-white/10 bg-dusk-surface px-3 py-2 font-mono text-xs text-dusk-text focus:border-dusk-pink/60 focus:outline-none"
            />
          </label>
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
            <span>{saving ? 'Saving...' : form.id ? 'Save Changes' : 'Create Project'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}


import { useCallback, useEffect, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  ExternalLink,
  FolderKanban,
  LogOut,
  Terminal,
  UserCircle,
  AlertTriangle,
} from 'lucide-react';
import { adminRequest, type AdminToastKind } from './adminApi';
import { AdminExperienceTab } from './AdminExperienceTab';
import { AdminLogin } from './AdminLogin';
import { AdminProfileTab } from './AdminProfileTab';
import { AdminProjectsTab } from './AdminProjectsTab';

type AdminTab = 'projects' | 'experience' | 'profile';

interface ToastItem {
  id: number;
  kind: AdminToastKind;
  message: string;
}

export default function AdminPage() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('projects');
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const notify = useCallback((kind: AdminToastKind, message: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, kind, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  useEffect(() => {
    let active = true;
    adminRequest<{ authenticated: boolean }>('/api/admin/login')
      .then((res) => {
        if (active && res.authenticated) {
          setAuthenticated(true);
        }
      })
      .catch(() => {
        if (active) setAuthenticated(false);
      })
      .finally(() => {
        if (active) setCheckingAuth(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    try {
      await adminRequest('/api/admin/login', { method: 'DELETE' });
    } catch {
      // Ignore logout network error
    }
    setAuthenticated(false);
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center font-mono text-xs uppercase tracking-[0.16em] text-dusk-muted">
        verifying admin session...
      </div>
    );
  }

  if (!authenticated) {
    return <AdminLogin onSuccess={() => setAuthenticated(true)} />;
  }

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    {
      id: 'projects',
      label: 'Projects',
      icon: <FolderKanban className="h-3.5 w-3.5" />,
    },
    {
      id: 'experience',
      label: 'Experience & Responsibilities',
      icon: <Briefcase className="h-3.5 w-3.5" />,
    },
    {
      id: 'profile',
      label: 'Profile & Bio',
      icon: <UserCircle className="h-3.5 w-3.5" />,
    },
  ];

  return (
    <div className="min-h-screen px-3 py-5 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl space-y-4">
        {/* Top OS Admin Bar */}
        <header className="os-window-active overflow-hidden rounded-os shadow-os">
          <div className="flex h-9 items-center justify-between border-b border-black/40 bg-dusk-titlebar px-3.5">
            <div className="flex items-center gap-2 font-mono text-[11px] text-dusk-inkText">
              <Terminal className="h-3.5 w-3.5 text-dusk-pink" />
              <span>admin://raghavgupta.tech</span>
            </div>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#3b3b50]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#3b3b50]" />
              <span className="h-2.5 w-2.5 rounded-full bg-dusk-pink/80" />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 bg-dusk-surface/90 px-4 py-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {tabs.map((tab) => {
                const active = tab.id === activeTab;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 rounded-lg px-3 py-2 font-mono text-[11px] uppercase tracking-[0.08em] transition ${
                      active
                        ? 'crt-pill font-bold text-dusk-pinkInk shadow-pill'
                        : 'border border-white/10 bg-dusk-terminal/70 text-dusk-muted hover:text-dusk-text'
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <a
                href="/"
                className="crt-hud inline-flex items-center gap-1.5 rounded-hud px-3 py-2 font-mono text-[11px] uppercase tracking-[0.1em] text-dusk-inkText shadow-hud transition hover:border-dusk-pink/60 hover:text-dusk-pink"
              >
                <span>View Live Site</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex items-center gap-1.5 rounded-hud border border-white/10 bg-dusk-terminal px-3 py-2 font-mono text-[11px] uppercase tracking-[0.1em] text-dusk-muted transition hover:border-red-400/40 hover:text-red-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Log out</span>
              </button>
            </div>
          </div>
        </header>

        {/* Active Tab Workspace */}
        <main>
          {activeTab === 'projects' && <AdminProjectsTab notify={notify} />}
          {activeTab === 'experience' && <AdminExperienceTab notify={notify} />}
          {activeTab === 'profile' && <AdminProfileTab notify={notify} />}
        </main>
      </div>

      {/* Toast Notifications */}
      {toasts.length > 0 && (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`crt-hud flex items-center gap-2 rounded-hud px-4 py-2.5 font-mono text-xs shadow-hud ${
                toast.kind === 'success'
                  ? 'border-[#39ff88]/40 text-[#39ff88]'
                  : 'border-red-400/50 text-red-300'
              }`}
            >
              {toast.kind === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0" />
              )}
              <span>{toast.message}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


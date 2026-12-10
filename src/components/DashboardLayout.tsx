import { useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  FileCode2,
  LayoutDashboard,
  LogOut,
  Menu,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { formatIdentity } from '../lib/identity';
import { BrandLogo } from './BrandLogo';
import { FirebaseConfigBanner } from './FirebaseConfigBanner';

interface DashboardLayoutProps {
  mode: 'member' | 'admin';
  title: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}

interface NavGroup {
  label: string;
  items: Array<{
    to: string;
    label: string;
    icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
    end: boolean;
  }>;
}

export function DashboardLayout({
  mode,
  title,
  subtitle,
  headerAction,
  children,
}: DashboardLayoutProps) {
  const { profile, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        mobileTriggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const memberGroups: NavGroup[] = [
    {
      label: 'Pembelajaran',
      items: [{ to: '/dashboard', label: 'Materi Belajar', icon: BookOpen, end: true }],
    },
    {
      label: 'Utilitas',
      items: [
        { to: '/dashboard/tools', label: 'Tools Digital', icon: Wrench, end: true },
        { to: '/dashboard/templates', label: 'Template', icon: FileCode2, end: false },
      ],
    },
  ];

  const adminGroups: NavGroup[] = [
    {
      label: 'Operasional',
      items: [{ to: '/admin', label: 'Ringkasan', icon: LayoutDashboard, end: true }],
    },
    {
      label: 'Konten',
      items: [
        { to: '/admin/materials', label: 'Kelola Materi', icon: BookOpen, end: false },
        { to: '/admin/tools', label: 'Kelola Tools', icon: Wrench, end: false },
        { to: '/admin/templates', label: 'Kelola Template', icon: FileCode2, end: false },
      ],
    },
    {
      label: 'Akses & Sistem',
      items: [
        { to: '/admin/members', label: 'Manajemen Member', icon: Users, end: false },
        { to: '/admin/settings', label: 'Tampilan & Logo', icon: Palette, end: false },
      ],
    },
  ];

  const navGroups = mode === 'admin' ? adminGroups : memberGroups;

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-sd-bg text-sd-ink flex flex-col">
      <a href="#main-content" className="sd-skip-link">
        Langsung ke konten utama
      </a>

      <FirebaseConfigBanner />

      <div className="flex flex-1 min-h-0">
        {mobileOpen && (
          <div
            aria-hidden="true"
            className="fixed inset-0 z-40 bg-black/75 lg:hidden"
            onClick={() => {
              setMobileOpen(false);
              mobileTriggerRef.current?.focus();
            }}
          />
        )}

        <aside
          aria-label="Navigasi workspace"
          className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-sd-line bg-sd-surface transition-[width,transform] duration-200 lg:static lg:translate-x-0 ${
            mobileOpen ? 'translate-x-0 w-68' : '-translate-x-full w-68'
          } ${collapsed ? 'lg:w-[76px]' : 'lg:w-64'}`}
        >
          <div className="flex h-16 items-center justify-between border-b border-sd-line px-4">
            <BrandLogo
              compact={collapsed}
              subtitle={collapsed ? undefined : mode === 'admin' ? 'Admin Panel' : 'Member Portal'}
            />

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                mobileTriggerRef.current?.focus();
              }}
              aria-label="Tutup navigasi"
              className="flex h-9 w-9 items-center justify-center rounded-md border border-sd-control text-sd-muted hover:text-sd-ink lg:hidden"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-expanded={!collapsed}
              aria-label={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
              title={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
              className="hidden h-8 w-8 items-center justify-center rounded-md text-sd-muted hover:bg-sd-surface-hover hover:text-sd-ink lg:flex"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
            {navGroups.map((group) => (
              <div key={group.label}>
                {!collapsed && (
                  <p className="mb-1.5 px-3 font-mono text-[11px] font-medium text-sd-subtle">
                    {group.label}
                  </p>
                )}
                <ul className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.to}>
                        <NavLink
                          to={item.to}
                          end={item.end}
                          title={collapsed ? item.label : undefined}
                          aria-label={collapsed ? item.label : undefined}
                          onClick={() => setMobileOpen(false)}
                          className={({ isActive }) =>
                            `relative flex min-h-11 items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                              collapsed ? 'lg:justify-center lg:px-0' : ''
                            } ${
                              isActive
                                ? 'bg-sd-surface-hover font-semibold text-sd-ink border border-sd-control'
                                : 'font-medium text-sd-muted border border-transparent hover:bg-sd-surface-hover/70 hover:text-sd-ink'
                            }`
                          }
                        >
                          {({ isActive }) => (
                            <>
                              {isActive && (
                                <span
                                  aria-hidden="true"
                                  className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-sd-accent"
                                />
                              )}
                              <Icon
                                aria-hidden={true}
                                className={`h-4 w-4 shrink-0 ${
                                  isActive ? 'text-sd-accent' : 'text-sd-subtle'
                                }`}
                              />
                              {!collapsed && <span className="truncate">{item.label}</span>}
                            </>
                          )}
                        </NavLink>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>

          <div className="border-t border-sd-line p-3">
            {!collapsed && (
              <div className="mb-2.5 rounded-md border border-sd-line bg-sd-bg px-3 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-sd-ink">
                    {profile?.displayName || 'Pengguna'}
                  </p>
                  <span className="font-mono text-[10px] font-medium uppercase text-sd-accent">
                    {profile?.role || mode}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-sd-subtle">
                  {formatIdentity(profile?.email)}
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              title={collapsed ? 'Keluar' : undefined}
              aria-label="Keluar dari akun"
              className={`sd-action flex min-h-10 w-full items-center justify-center gap-2 rounded-md border border-sd-control bg-sd-bg px-3 py-2 text-xs font-semibold text-sd-ink hover:border-sd-danger-border hover:bg-sd-danger-bg hover:text-sd-danger-ink ${
                collapsed ? 'lg:px-0' : ''
              }`}
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {!collapsed && <span>Keluar</span>}
            </button>
          </div>
        </aside>

        <div className="flex flex-1 flex-col min-w-0">
          <header className="sticky top-0 z-30 border-b border-sd-line bg-sd-bg px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  ref={mobileTriggerRef}
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  aria-expanded={mobileOpen}
                  aria-label="Buka navigasi"
                  className="flex h-10 w-10 items-center justify-center rounded-md border border-sd-control bg-sd-surface text-sd-ink lg:hidden"
                >
                  <Menu className="h-4 w-4" aria-hidden="true" />
                </button>
                <div className="min-w-0">
                  <h1 className="truncate font-display text-xl font-bold text-sd-ink">
                    {title}
                  </h1>
                  {subtitle && (
                    <p className="truncate text-xs text-sd-muted mt-0.5">{subtitle}</p>
                  )}
                </div>
              </div>
              {headerAction && <div className="shrink-0">{headerAction}</div>}
            </div>
          </header>

          <main id="main-content" className="flex-1 px-4 py-7 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}

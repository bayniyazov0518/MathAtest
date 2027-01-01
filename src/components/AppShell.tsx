import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { Menu, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import type { IconType } from './ArtIcons';
import { BrandMark, KaaWord } from './BrandMark';
import { LanguageSwitcher } from './LanguageSwitcher';
import { TelegramGroupNavLink } from './TelegramGroup';
import { ThemeToggle } from './ThemeToggle';
import { TrialBadge, TrialStrip, useTrialNotice } from './TrialNotice';

export interface ShellNavItem {
  id: string;
  label: string;
  sub?: string;
  icon: IconType;
  color: string;
  active?: boolean;
  onSelect: () => void;
}

interface AppShellProps {
  navItems: ShellNavItem[];
  /** Page name shown in the header after "KAAAtest". */
  crumb: string;
  /** Main button of the header. */
  action: ReactNode;
  navTop?: ReactNode;
  sidebarFooter?: ReactNode;
  /** Shown last in the page footer. */
  footerExtra?: ReactNode;
  children: ReactNode;
}

/** MathKAA's page frame: sidebar, sticky header, content and footer. */
export function AppShell({
  navItems,
  crumb,
  action,
  navTop,
  sidebarFooter,
  footerExtra,
  children,
}: AppShellProps) {
  const { t } = useLanguage();
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const trial = useTrialNotice();

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  return (
    <div className={`${collapsed ? 'sidebar-collapsed' : ''} ${drawerOpen ? 'drawer-open' : ''}`}>
      {drawerOpen && (
        <div
          className="fixed inset-0 z-[55] bg-black/50 min-[781px]:hidden"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      <aside className="mk-sidebar">
        <div className="flex items-start justify-between">
          <BrandMark slogan={t.shell.slogan} />
          <button
            type="button"
            className="mk-icon-btn mk-mobile-only"
            onClick={() => setDrawerOpen(false)}
            aria-label={t.shell.closeMenuAria}
          >
            <X />
          </button>
        </div>

        {navTop}
        <nav className="flex-1">
          {navItems.map(({ id, label, sub, icon: Icon, color, active, onSelect }) => (
            <button
              key={id}
              type="button"
              title={collapsed ? label : undefined}
              aria-label={label}
              aria-current={active ? 'page' : undefined}
              className={`mk-nav-item ${active ? 'active' : ''}`}
              onClick={() => {
                onSelect();
                setDrawerOpen(false);
              }}
            >
              <Icon style={{ '--nav-accent': color } as CSSProperties} strokeWidth={1.8} aria-hidden="true" />
              <span className="mk-hide-collapsed min-w-0">
                {label}
                {sub && <span className="mk-nav-sub">{sub}</span>}
              </span>
            </button>
          ))}
          <TelegramGroupNavLink onOpen={() => setDrawerOpen(false)} />
        </nav>
        {sidebarFooter && <div className="mk-hide-collapsed">{sidebarFooter}</div>}
      </aside>

      <div className="mk-main-area">
        {trial.open && <TrialStrip onClose={trial.close} />}
        <header className="mk-header">
          <button
            type="button"
            className="mk-icon-btn mk-desktop-only"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={t.shell.collapseMenuAria}
            aria-expanded={!collapsed}
          >
            <Menu />
          </button>
          <button
            type="button"
            className="mk-icon-btn mk-mobile-only"
            onClick={() => setDrawerOpen(true)}
            aria-label={t.shell.openMenuAria}
          >
            <Menu />
          </button>
          <div className="mk-header-crumb mk-desktop-only">
            <KaaWord suffix="Atest" /> <small>· {crumb}</small>
          </div>
          {!trial.open && <TrialBadge onOpen={trial.show} />}
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
            {action}
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </header>

        <main className="main-content">{children}</main>

        <footer className="mk-footer">
          <span>{t.welcome.footerLeft}</span>
          <span>{t.welcome.footerRight}</span>
          <span className="font-semibold">{t.welcome.footerCredit}</span>
          {footerExtra}
        </footer>
      </div>
    </div>
  );
}

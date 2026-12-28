import {ReactNode, useState} from 'react';
import {
  ArrowLeft,
  Clock,
  Cpu,
  History,
  LayoutDashboard,
  Menu,
  Moon,
  Play,
  Settings,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import {ActiveTimerState, AppSettings, DeviceState, PageId} from '../types';
import {BrandMark} from './BrandMark';
import {SafeImage} from './SafeImage';
import {ASSETS} from '../data/assets';

interface AppShellProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  settings: AppSettings;
  device: DeviceState;
  activeTimer: ActiveTimerState;
  onOpenTimer: () => void;
  children: ReactNode;
}

const NAV_ITEMS: Array<{
  id: PageId;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  {id: 'dashboard', label: 'Overview', icon: LayoutDashboard},
  {id: 'history', label: 'Session History', icon: History},
  {id: 'insights', label: 'AI Insights', icon: Sparkles},
  {id: 'device', label: 'Device', icon: Cpu},
  {id: 'settings', label: 'Settings & Privacy', icon: Settings},
];

const PAGE_TITLES: Record<PageId, string> = {
  landing: 'Home',
  dashboard: 'Productivity Dashboard',
  history: 'Session History',
  insights: 'AI Insights',
  device: 'Device Management',
  settings: 'Settings & Privacy',
};

function formatCountdown(seconds: number): string {
  const m = Math.floor(Math.max(0, seconds) / 60);
  const s = Math.max(0, seconds) % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function AppShell({
  activePage,
  onNavigate,
  isDark,
  onToggleTheme,
  settings,
  device,
  activeTimer,
  onOpenTimer,
  children,
}: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = settings.profile.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? '')
    .join('');

  const handleSelectPage = (page: PageId) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  const deviceStatusLabel =
    device.connectionState === 'connected'
      ? 'Demo: Connected'
      : device.connectionState === 'synchronizing'
      ? 'Demo: Syncing'
      : device.connectionState === 'error'
      ? 'Demo: Sync Error'
      : 'Demo: Disconnected';

  const deviceDotColor =
    device.connectionState === 'connected'
      ? 'bg-[#66D6A5]'
      : device.connectionState === 'synchronizing'
      ? 'bg-[#56C8F5]'
      : device.connectionState === 'error'
      ? 'bg-[#FF9B83]'
      : 'bg-[#9AAAC0]';

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[var(--bt-bg-secondary)]">
      <div className="flex h-16 items-center justify-between px-6 border-b border-[var(--bt-border)]">
        <button
          type="button"
          onClick={() => handleSelectPage('landing')}
          className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bt-accent)] rounded-md"
        >
          <BrandMark showIcon />
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-lg text-[var(--bt-muted)] hover:text-[var(--bt-text)] hover:bg-black/5 dark:hover:bg-white/10"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label="Workspace navigation" className="flex-1 px-3 py-5 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectPage(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[14px] font-medium transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bt-accent)] ${
                isActive
                  ? 'bg-white text-[var(--bt-text)] border border-[var(--bt-border)] shadow-xs dark:bg-[#56C8F5]/14 dark:text-[#56C8F5] dark:border-[#56C8F5]/30'
                  : 'text-[var(--bt-muted)] border border-transparent hover:text-[var(--bt-text)] hover:bg-black/[0.03] dark:hover:bg-white/[0.05]'
              }`}
            >
              <Icon
                className={`w-[18px] h-[18px] shrink-0 ${
                  isActive ? 'text-[var(--bt-accent)]' : ''
                }`}
                strokeWidth={1.75}
              />
              <span>{item.label}</span>
            </button>
          );
        })}

        <div className="pt-5 mt-5 border-t border-[var(--bt-border)] space-y-2">
          <button
            type="button"
            onClick={() => handleSelectPage('device')}
            className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[var(--bt-card)] border border-[var(--bt-border)] hover:border-[var(--bt-border-strong)] transition-colors text-left"
          >
            <span className="inline-flex items-center gap-2 text-[12px] text-[var(--bt-muted)] whitespace-nowrap">
              <span className={`w-2 h-2 rounded-full shrink-0 ${deviceDotColor}`} />
              <span>{deviceStatusLabel}</span>
            </span>
            <Cpu className="w-3.5 h-3.5 text-[var(--bt-muted)] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => handleSelectPage('landing')}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-[13px] font-medium text-[var(--bt-muted)] hover:text-[var(--bt-text)] hover:bg-black/[0.03] dark:hover:bg-white/[0.05] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>Back to Home</span>
          </button>
        </div>
      </nav>

      <div className="p-4 border-t border-[var(--bt-border)]">
        <button
          type="button"
          onClick={() => handleSelectPage('settings')}
          className="w-full flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-black/[0.03] dark:hover:bg-white/[0.05] transition-colors text-left"
        >
          {settings.profile.useCustomAvatar ? (
            <SafeImage
              src={ASSETS.studentAvatar}
              alt={settings.profile.name}
              fallbackLabel={initials || 'BT'}
              className="w-9 h-9 rounded-full object-cover shrink-0 border border-[var(--bt-border)]"
            />
          ) : (
            <span className="w-9 h-9 rounded-full bg-[#56C8F5]/16 text-[var(--bt-accent)] text-xs font-semibold flex items-center justify-center shrink-0">
              {initials || 'BT'}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-medium text-[var(--bt-text)] truncate">
              {settings.profile.name}
            </p>
            <p className="text-[11px] text-[var(--bt-muted)] truncate">
              {settings.profile.program}
            </p>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--bt-bg)] text-[var(--bt-text)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-[var(--bt-border)] sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <button
            type="button"
            aria-label="Close navigation backdrop"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-[#050912]/70 backdrop-blur-xs"
          />
          <aside className="relative z-10 w-68 max-w-[84vw] h-full border-r border-[var(--bt-border)] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col relative">
        <header className="sticky top-0 z-30 h-16 flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 bg-[var(--bt-bg)]/90 backdrop-blur-md border-b border-[var(--bt-border)]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-[var(--bt-muted)] hover:text-[var(--bt-text)] hover:bg-black/5 dark:hover:bg-white/10"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[13px] text-[var(--bt-muted)] hidden sm:inline whitespace-nowrap shrink-0">
                BeyondTime
              </span>
              <span aria-hidden="true" className="text-[var(--bt-muted)]/40 hidden sm:inline">
                /
              </span>
              <h1 className="text-[15px] font-semibold text-[var(--bt-text)] truncate">
                {PAGE_TITLES[activePage]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-md border border-[var(--bt-border)] bg-[var(--bt-bg-secondary)] text-[11px] font-medium text-[var(--bt-muted)] whitespace-nowrap shrink-0">
              Sample Data
            </span>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-lg bt-btn-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bt-accent)]"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-[#8CE4E8]" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenTimer}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-semibold bt-btn-primary whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bt-accent)]"
            >
              {activeTimer.isRunning ? (
                <>
                  <Clock className="w-4 h-4" />
                  <span className="font-mono tabular-nums">
                    {formatCountdown(activeTimer.remainingSeconds)}
                  </span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Demo Timer</span>
                </>
              )}
            </button>
          </div>
        </header>

        <main className="relative z-10 flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-[1380px] w-full mx-auto animate-bt-enter">
          {children}
        </main>
      </div>
    </div>
  );
}

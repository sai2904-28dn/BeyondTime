import {useState} from 'react';
import {
  Camera,
  Check,
  Download,
  Monitor,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  User,
} from 'lucide-react';
import {AppSettings, StudySession, ThemeMode} from '../types';
import {exportSessionsToCsv} from '../utils/analytics';

interface SettingsPageProps {
  settings: AppSettings;
  sessions: StudySession[];
  onUpdateSettings: (next: AppSettings) => void;
  onResetDemoData: () => void;
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3.5">
      <div>
        <p className="text-[14px] font-medium text-[var(--bt-text)]">{label}</p>
        <p className="text-[12px] text-[var(--bt-muted)] mt-0.5 leading-relaxed">
          {description}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors mt-0.5 ${
          checked ? 'bg-[#56C8F5]' : 'bg-[var(--bt-muted)]/35'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 rounded-full bg-white shadow transform transition-transform mt-0.5 ${
            checked ? 'translate-x-5.5' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsPage({
  settings,
  sessions,
  onUpdateSettings,
  onResetDemoData,
}: SettingsPageProps) {
  const [savedMsg, setSavedMsg] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const flashSaved = () => {
    setSavedMsg('Saved locally');
    window.setTimeout(() => setSavedMsg(''), 1800);
  };

  const patchProfile = (patch: Partial<AppSettings['profile']>) => {
    onUpdateSettings({...settings, profile: {...settings.profile, ...patch}});
    flashSaved();
  };

  const patchGoals = (patch: Partial<AppSettings['goals']>) => {
    onUpdateSettings({...settings, goals: {...settings.goals, ...patch}});
    flashSaved();
  };

  const patchTimer = (patch: Partial<AppSettings['timer']>) => {
    onUpdateSettings({...settings, timer: {...settings.timer, ...patch}});
    flashSaved();
  };

  const patchNotifications = (patch: Partial<AppSettings['notifications']>) => {
    onUpdateSettings({
      ...settings,
      notifications: {...settings.notifications, ...patch},
    });
    flashSaved();
  };

  const patchPrivacy = (patch: Partial<AppSettings['privacy']>) => {
    onUpdateSettings({...settings, privacy: {...settings.privacy, ...patch}});
    flashSaved();
  };

  const setTheme = (theme: ThemeMode) => {
    onUpdateSettings({...settings, theme});
    flashSaved();
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[26px] font-semibold tracking-[-0.025em] text-[var(--bt-text)]">
            Settings &amp; Privacy
          </h2>
          <p className="text-[13px] text-[var(--bt-muted)] mt-1">
            Preferences save automatically in your browser using localStorage.
          </p>
        </div>
        {savedMsg && (
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--bt-success)]">
            <Check className="w-4 h-4" />
            {savedMsg}
          </span>
        )}
      </div>

      {/* Appearance */}
      <section className="p-6 rounded-2xl bt-surface space-y-4">
        <div>
          <h3 className="text-[16px] font-semibold text-[var(--bt-text)]">Appearance</h3>
          <p className="text-[12px] text-[var(--bt-muted)] mt-0.5">
            Switch between Midnight Navy dark mode, clean light mode, or system preference.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {(
            [
              {id: 'dark', label: 'Dark', icon: Moon},
              {id: 'light', label: 'Light', icon: Sun},
              {id: 'system', label: 'System', icon: Monitor},
            ] as const
          ).map((opt) => {
            const Icon = opt.icon;
            const active = settings.theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTheme(opt.id)}
                className={`flex flex-col sm:flex-row items-center justify-center gap-2 py-3 px-4 rounded-xl text-[13px] font-medium border transition-colors ${
                  active
                    ? 'border-[var(--bt-border-strong)] bg-[#56C8F5]/14 text-[var(--bt-text)]'
                    : 'border-[var(--bt-border)] bg-[var(--bt-bg-secondary)]/60 text-[var(--bt-muted)] hover:text-[var(--bt-text)]'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-[var(--bt-accent)]' : ''}`} />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Study & Pomodoro Preferences */}
      <section className="p-6 rounded-2xl bt-surface space-y-5">
        <div>
          <h3 className="text-[16px] font-semibold text-[var(--bt-text)]">
            Study Goals &amp; Pomodoro Timer
          </h3>
          <p className="text-[12px] text-[var(--bt-muted)] mt-0.5">
            Applies to dashboard targets and the website demonstration timer.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-[12px] text-[var(--bt-muted)] mb-1.5">
              Daily Study Goal (min)
            </label>
            <input
              type="number"
              min={30}
              max={720}
              step={15}
              value={settings.goals.dailyMinutes}
              onChange={(e) =>
                patchGoals({dailyMinutes: Math.max(30, Math.min(720, Number(e.target.value) || 180))})
              }
              className="w-full px-3.5 py-2 rounded-xl text-[13px] font-mono bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] text-[var(--bt-text)]"
            />
          </div>

          <div>
            <label className="block text-[12px] text-[var(--bt-muted)] mb-1.5">
              Weekly Target (hours)
            </label>
            <input
              type="number"
              min={1}
              max={80}
              value={settings.goals.weeklyHours}
              onChange={(e) =>
                patchGoals({weeklyHours: Math.max(1, Math.min(80, Number(e.target.value) || 20))})
              }
              className="w-full px-3.5 py-2 rounded-xl text-[13px] font-mono bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] text-[var(--bt-text)]"
            />
          </div>

          <div>
            <label className="block text-[12px] text-[var(--bt-muted)] mb-1.5">
              Focus Duration (min)
            </label>
            <input
              type="number"
              min={5}
              max={120}
              value={settings.timer.focusMinutes}
              onChange={(e) =>
                patchTimer({focusMinutes: Math.max(5, Math.min(120, Number(e.target.value) || 25))})
              }
              className="w-full px-3.5 py-2 rounded-xl text-[13px] font-mono bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] text-[var(--bt-text)]"
            />
          </div>

          <div>
            <label className="block text-[12px] text-[var(--bt-muted)] mb-1.5">
              Short Break (min)
            </label>
            <input
              type="number"
              min={1}
              max={30}
              value={settings.timer.shortBreakMinutes}
              onChange={(e) =>
                patchTimer({
                  shortBreakMinutes: Math.max(1, Math.min(30, Number(e.target.value) || 5)),
                })
              }
              className="w-full px-3.5 py-2 rounded-xl text-[13px] font-mono bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] text-[var(--bt-text)]"
            />
          </div>

          <div>
            <label className="block text-[12px] text-[var(--bt-muted)] mb-1.5">
              Long Break (min)
            </label>
            <input
              type="number"
              min={5}
              max={60}
              value={settings.timer.longBreakMinutes}
              onChange={(e) =>
                patchTimer({
                  longBreakMinutes: Math.max(5, Math.min(60, Number(e.target.value) || 15)),
                })
              }
              className="w-full px-3.5 py-2 rounded-xl text-[13px] font-mono bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] text-[var(--bt-text)]"
            />
          </div>

          <div>
            <label className="block text-[12px] text-[var(--bt-muted)] mb-1.5">
              Long Break Interval (blocks)
            </label>
            <input
              type="number"
              min={2}
              max={8}
              value={settings.timer.longBreakInterval}
              onChange={(e) =>
                patchTimer({
                  longBreakInterval: Math.max(2, Math.min(8, Number(e.target.value) || 4)),
                })
              }
              className="w-full px-3.5 py-2 rounded-xl text-[13px] font-mono bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] text-[var(--bt-text)]"
            />
          </div>
        </div>
      </section>

      {/* Notifications */}
      <section className="p-6 rounded-2xl bt-surface">
        <h3 className="text-[16px] font-semibold text-[var(--bt-text)] mb-1">
          Notifications (Preferences)
        </h3>
        <p className="text-[12px] text-[var(--bt-muted)] mb-2">
          Saved locally for future browser push and hardware chime syncing.
        </p>
        <div className="divide-y divide-[var(--bt-border)]">
          <ToggleRow
            label="Session completion alerts"
            description="Notify when a focus block or break countdown finishes."
            checked={settings.notifications.sessionComplete}
            onChange={(v) => patchNotifications({sessionComplete: v})}
          />
          <ToggleRow
            label="Study & break reminders"
            description="Gentle cue to stand up and step away between Pomodoro cycles."
            checked={settings.notifications.breakReminder}
            onChange={(v) => patchNotifications({breakReminder: v})}
          />
          <ToggleRow
            label="Daily goal reminders"
            description="Highlight when you reach 50% and 100% of your daily study target."
            checked={settings.notifications.dailyGoalMilestone}
            onChange={(v) => patchNotifications({dailyGoalMilestone: v})}
          />
          <ToggleRow
            label="Evening recap prompt"
            description="Optional summary reminder to review completed sessions."
            checked={settings.notifications.eveningRecap}
            onChange={(v) => patchNotifications({eveningRecap: v})}
          />
        </div>
      </section>

      {/* Privacy & Sensor Controls */}
      <section className="p-6 rounded-2xl bt-surface space-y-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[var(--bt-success)] shrink-0 mt-0.5" />
          <div>
            <h3 className="text-[16px] font-semibold text-[var(--bt-text)]">
              Privacy &amp; Optional Sensors
            </h3>
            <p className="text-[12px] text-[var(--bt-muted)] mt-0.5 leading-relaxed">
              Camera footage stays strictly on the Raspberry Pi when enabled and is never uploaded to the cloud.
              The LD2410C millimeter-wave radar measures human presence and movement only—never phone usage.
            </p>
          </div>
        </div>

        <div className="divide-y divide-[var(--bt-border)]">
          <ToggleRow
            label="Optional camera-based behavioral analysis"
            description="Off by default. Enabling indicates preference for local-only signal estimation on future connected hardware."
            checked={settings.privacy.cameraAnalysisEnabled}
            onChange={(v) => patchPrivacy({cameraAnalysisEnabled: v})}
          />
          <ToggleRow
            label="LD2410C radar presence detection"
            description="Tracks human presence and movement at the desk only. Does not capture images or identify individuals."
            checked={settings.privacy.radarPresenceEnabled}
            onChange={(v) => patchPrivacy({radarPresenceEnabled: v})}
          />
        </div>

        <div className="p-4 rounded-xl bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] flex items-start gap-2.5 text-[12px] text-[var(--bt-muted)]">
          <Camera className="w-4 h-4 text-[var(--bt-accent)] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Data handling transparency:</strong> All records inside this prototype
            remain inside your browser&apos;s localStorage. No video frames, cloud logins, or
            third-party analytics scripts are transmitted.
          </p>
        </div>
      </section>

      {/* Account / Profile (Auth Not Configured Notice) */}
      <section className="p-6 rounded-2xl bt-surface space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <User className="w-5 h-5 text-[var(--bt-accent)]" />
            <div>
              <h3 className="text-[16px] font-semibold text-[var(--bt-text)]">
                Student Profile (Local Demo)
              </h3>
              <p className="text-[12px] text-[var(--bt-muted)]">
                Account authentication is not configured yet—no passwords or tokens are stored.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[12px] text-[var(--bt-muted)] mb-1.5">
              Display Name
            </label>
            <input
              type="text"
              value={settings.profile.name}
              onChange={(e) => patchProfile({name: e.target.value})}
              className="w-full px-3.5 py-2 rounded-xl text-[13px] bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] text-[var(--bt-text)]"
            />
          </div>
          <div>
            <label className="block text-[12px] text-[var(--bt-muted)] mb-1.5">
              Program / Major
            </label>
            <input
              type="text"
              value={settings.profile.program}
              onChange={(e) => patchProfile({program: e.target.value})}
              className="w-full px-3.5 py-2 rounded-xl text-[13px] bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] text-[var(--bt-text)]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[12px] text-[var(--bt-muted)] mb-1.5">
            Academic Focus Goal
          </label>
          <input
            type="text"
            value={settings.profile.academicGoal}
            onChange={(e) => patchProfile({academicGoal: e.target.value})}
            className="w-full px-3.5 py-2 rounded-xl text-[13px] bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] text-[var(--bt-text)]"
          />
        </div>
      </section>

      {/* Data Management */}
      <section className="p-6 rounded-2xl bt-surface flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-[15px] font-semibold text-[var(--bt-text)]">
            Local Data Controls
          </h3>
          <p className="text-[12px] text-[var(--bt-muted)] mt-0.5">
            Export your {sessions.length} sessions as CSV or reset the sample dataset.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => exportSessionsToCsv(sessions)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-medium bt-btn-secondary"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          {confirmReset ? (
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetDemoData();
                  setConfirmReset(false);
                  flashSaved();
                }}
                className="px-3.5 py-2 rounded-lg text-[13px] font-semibold bg-[#FF9B83] text-[#0B1220]"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 rounded-lg text-[13px] font-medium bt-btn-secondary"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-medium bt-btn-secondary text-[#FF9B83]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Demo Data</span>
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

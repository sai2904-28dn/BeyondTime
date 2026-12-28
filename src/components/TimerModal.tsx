import {useEffect} from 'react';
import {CheckCircle2, Pause, Play, RotateCcw, X} from 'lucide-react';
import {ActiveTimerState, TimerPreferences} from '../types';
import {SUBJECTS} from '../data/seedData';

interface TimerModalProps {
  timer: ActiveTimerState;
  preferences: TimerPreferences;
  onClose: () => void;
  onStartPause: () => void;
  onReset: () => void;
  onChangeMode: (mode: ActiveTimerState['mode']) => void;
  onChangeSubject: (subject: string) => void;
  onFinishAndLog: (status: 'completed' | 'interrupted') => void;
}

function formatTime(sec: number): string {
  const safe = Math.max(0, sec);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function TimerModal({
  timer,
  preferences,
  onClose,
  onStartPause,
  onReset,
  onChangeMode,
  onChangeSubject,
  onFinishAndLog,
}: TimerModalProps) {
  useEffect(() => {
    if (!timer.isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [timer.isOpen, onClose]);

  if (!timer.isOpen) return null;

  const progress =
    timer.totalSeconds > 0
      ? Math.max(0, Math.min(1, 1 - timer.remainingSeconds / timer.totalSeconds))
      : 0;
  const elapsedMinutes = Math.max(
    1,
    Math.round((timer.totalSeconds - timer.remainingSeconds) / 60)
  );
  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const modeLabel =
    timer.mode === 'focus'
      ? 'Website Demo Focus Timer'
      : timer.mode === 'shortBreak'
      ? 'Short Break'
      : 'Long Break';

  const cyclePosition = (timer.completedFocusCount % preferences.longBreakInterval) + 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050912]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Website Demonstration Pomodoro Timer"
    >
      <div className="w-full max-w-md rounded-2xl bt-ai-surface shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--bt-border)]">
          <div>
            <h2 className="text-[16px] font-semibold text-[var(--bt-text)]">
              {modeLabel}
            </h2>
            <p className="text-[12px] text-[var(--bt-muted)]">
              Separate from physical BeyondTime clock hardware
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Minimize timer"
            className="p-2 rounded-lg text-[var(--bt-muted)] hover:text-[var(--bt-text)] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Mode segmented control */}
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)]">
            {(
              [
                {id: 'focus', label: `Focus ${preferences.focusMinutes}m`},
                {id: 'shortBreak', label: `Short ${preferences.shortBreakMinutes}m`},
                {id: 'longBreak', label: `Long ${preferences.longBreakMinutes}m`},
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeMode(opt.id)}
                className={`py-1.5 px-2 text-[12px] font-medium rounded-lg transition-colors whitespace-nowrap ${
                  timer.mode === opt.id
                    ? 'bg-white text-[var(--bt-text)] border border-[var(--bt-border)] shadow-xs dark:bg-[#56C8F5]/20 dark:text-[#56C8F5] dark:border-[#56C8F5]/35'
                    : 'text-[var(--bt-muted)] border border-transparent hover:text-[var(--bt-text)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Circular dial matching physical clock mockup */}
          <div className="flex flex-col items-center justify-center py-1">
            <div className="relative w-56 h-56 flex items-center justify-center rounded-full bg-[var(--bt-bg-secondary)] dark:bg-[#0B1220] border border-[var(--bt-border)]">
              <svg
                width="216"
                height="216"
                viewBox="0 0 216 216"
                className="-rotate-90"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="btModalRing" x1="0" y1="0" x2="1" y2="1">
                    <stop
                      offset="0%"
                      stopColor={timer.mode === 'focus' ? '#56C8F5' : '#66D6A5'}
                    />
                    <stop
                      offset="100%"
                      stopColor={timer.mode === 'focus' ? '#8CE4E8' : '#3AB384'}
                    />
                  </linearGradient>
                </defs>
                <circle
                  cx="108"
                  cy="108"
                  r={radius}
                  fill="none"
                  stroke="rgba(86,200,245,0.16)"
                  strokeWidth="6"
                />
                <circle
                  cx="108"
                  cy="108"
                  r={radius}
                  fill="none"
                  stroke="url(#btModalRing)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-[stroke-dashoffset] duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-[44px] font-medium tracking-tight text-[var(--bt-text)] tabular-nums leading-none">
                  {formatTime(timer.remainingSeconds)}
                </span>
                <span className="mt-2 text-[12px] text-[var(--bt-muted)]">
                  {timer.mode === 'focus'
                    ? `${timer.subject} · Block ${cyclePosition}/${preferences.longBreakInterval}`
                    : 'Away from desk'}
                </span>
              </div>
            </div>
          </div>

          {timer.mode === 'focus' && (
            <div>
              <label
                htmlFor="timer-subject"
                className="block text-[12px] font-medium text-[var(--bt-muted)] mb-1.5"
              >
                Subject
              </label>
              <select
                id="timer-subject"
                value={timer.subject}
                onChange={(e) => onChangeSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl text-[14px] bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] text-[var(--bt-text)] focus:outline-none focus:ring-2 focus:ring-[var(--bt-accent)]"
              >
                {SUBJECTS.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={onReset}
              aria-label="Reset timer"
              className="p-3 rounded-xl bt-btn-secondary"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onStartPause}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl text-[14px] font-semibold bt-btn-primary"
            >
              {timer.isRunning ? (
                <>
                  <Pause className="w-4 h-4 fill-current" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {timer.remainingSeconds < timer.totalSeconds ? 'Resume' : 'Start Timer'}
                  </span>
                </>
              )}
            </button>
          </div>

          <div className="pt-4 border-t border-[var(--bt-border)] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onFinishAndLog('interrupted')}
              className="text-[13px] font-medium text-[var(--bt-muted)] hover:text-[var(--bt-text)] transition-colors"
            >
              Log as Interrupted ({elapsedMinutes}m)
            </button>
            <button
              type="button"
              onClick={() => onFinishAndLog('completed')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[13px] font-medium bt-btn-secondary"
            >
              <CheckCircle2 className="w-4 h-4 text-[var(--bt-success)]" />
              <span>Complete &amp; Log</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

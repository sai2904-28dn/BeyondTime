import {useEffect, useState} from 'react';
import {Trash2, X} from 'lucide-react';
import {StudySession} from '../types';
import {formatDateReadable, getPresenceMinutes} from '../utils/analytics';

interface SessionDetailDrawerProps {
  session: StudySession | null;
  onClose: () => void;
  onUpdateNotes: (id: string, notes: string) => void;
  onDelete: (id: string) => void;
}

export function SessionDetailDrawer({
  session,
  onClose,
  onUpdateNotes,
  onDelete,
}: SessionDetailDrawerProps) {
  const [notesDraft, setNotesDraft] = useState('');
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    setNotesDraft(session?.notes ?? '');
    setSavedFlag(false);
  }, [session]);

  useEffect(() => {
    if (!session) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [session, onClose]);

  if (!session) return null;

  const statusText =
    session.status === 'completed'
      ? 'Completed'
      : session.status === 'interrupted'
      ? 'Interrupted'
      : 'Break';

  const statusColor =
    session.status === 'completed'
      ? 'text-[var(--bt-success)]'
      : session.status === 'interrupted'
      ? 'text-[var(--bt-warning)]'
      : 'text-[var(--bt-muted)]';

  const presenceMin = getPresenceMinutes(session);

  const handleSave = () => {
    onUpdateNotes(session.id, notesDraft.trim());
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close session details"
        onClick={onClose}
        className="fixed inset-0 bg-[#050912]/70 backdrop-blur-xs"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Session details"
        className="relative z-10 w-full max-w-md h-full bg-[var(--bt-bg-secondary)] border-l border-[var(--bt-border)] flex flex-col shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[var(--bt-border)]">
          <div>
            <p className="text-[12px] text-[var(--bt-muted)]">
              {formatDateReadable(session.date)} · {session.sessionType} ·{' '}
              <span className={statusColor}>{statusText}</span>
            </p>
            <h2 className="text-[20px] font-semibold text-[var(--bt-text)] mt-1">
              {session.subject}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="p-2 -mr-2 rounded-lg text-[var(--bt-muted)] hover:text-[var(--bt-text)] hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          <div className="grid grid-cols-2 gap-y-5 gap-x-6 pb-6 border-b border-[var(--bt-border)]">
            <div>
              <p className="text-[12px] text-[var(--bt-muted)]">Time Window</p>
              <p className="font-mono text-[15px] font-medium text-[var(--bt-text)] tabular-nums mt-1">
                {session.startTime} – {session.endTime}
              </p>
            </div>
            <div>
              <p className="text-[12px] text-[var(--bt-muted)]">Duration / Planned</p>
              <p className="font-mono text-[15px] font-medium text-[var(--bt-text)] tabular-nums mt-1">
                {session.durationMinutes} min{' '}
                <span className="text-[var(--bt-muted)] font-normal">
                  / {session.plannedMinutes}
                </span>
              </p>
            </div>
            <div>
              <p className="text-[12px] text-[var(--bt-muted)]">Est. Focus Signal</p>
              <p className="font-mono text-[15px] font-medium text-[var(--bt-accent)] tabular-nums mt-1">
                {session.estimatedFocusScore !== null
                  ? `${session.estimatedFocusScore} / 100`
                  : 'N/A'}
              </p>
            </div>
            <div>
              <p className="text-[12px] text-[var(--bt-muted)]">Est. Distractions</p>
              <p className="font-mono text-[15px] font-medium text-[var(--bt-text)] tabular-nums mt-1">
                {session.estimatedDistractions}
              </p>
            </div>
            <div>
              <p className="text-[12px] text-[var(--bt-muted)]">Presence Duration (Demo)</p>
              <p className="font-mono text-[15px] font-medium text-[var(--bt-teal)] tabular-nums mt-1">
                {presenceMin} min ({session.radarPresencePct}%)
              </p>
            </div>
            <div>
              <p className="text-[12px] text-[var(--bt-muted)]">Optional Camera Signal</p>
              <p className="text-[14px] font-medium text-[var(--bt-text)] mt-1">
                {session.cameraUsed ? 'Enabled (local only)' : 'Off'}
              </p>
            </div>
          </div>

          <div className="space-y-2.5 pb-6 border-b border-[var(--bt-border)]">
            <h3 className="text-[13px] font-semibold text-[var(--bt-text)]">
              Sensor &amp; Origin Notes
            </h3>
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[var(--bt-muted)]">Data origin</span>
              <span className="text-[var(--bt-text)]">
                {session.source === 'timer'
                  ? 'Logged in website demo timer'
                  : 'Simulated sample dataset'}
              </span>
            </div>
            <p className="text-[12px] leading-relaxed text-[var(--bt-muted)] pt-1">
              The LD2410C millimeter-wave radar measures human presence and movement
              only—never phone usage or apps. Optional camera signals represent local
              behavioral estimates on the Raspberry Pi and are not scientific measures
              of concentration.
            </p>
          </div>

          <div className="space-y-2.5">
            <label
              htmlFor="drawer-notes"
              className="block text-[13px] font-semibold text-[var(--bt-text)]"
            >
              Session Notes
            </label>
            <textarea
              id="drawer-notes"
              rows={4}
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              placeholder="Write down what you finished or what interrupted your focus..."
              className="w-full px-3.5 py-2.5 rounded-xl text-[14px] bg-[var(--bt-card)] border border-[var(--bt-border)] text-[var(--bt-text)] focus:outline-none focus:ring-2 focus:ring-[var(--bt-accent)] resize-none"
            />
            <div className="flex items-center justify-between">
              <span className="text-[12px] text-[var(--bt-success)]">
                {savedFlag ? 'Notes saved' : ''}
              </span>
              <button
                type="button"
                onClick={handleSave}
                className="px-4 py-2 rounded-lg text-[13px] font-semibold bt-btn-primary"
              >
                Save Notes
              </button>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[var(--bt-border)] flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              onDelete(session.id);
              onClose();
            }}
            className="inline-flex items-center gap-2 text-[13px] font-medium text-[#FF9B83] hover:opacity-80"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete Session</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-[13px] font-medium bt-btn-secondary"
          >
            Done
          </button>
        </div>
      </aside>
    </div>
  );
}

import {useMemo, useState} from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Download,
  LayoutGrid,
  List,
  Plus,
  Search,
  X,
} from 'lucide-react';
import {SessionStatus, SessionType, StudySession} from '../types';
import {addMinutesToTime, SUBJECTS, toLocalDateKey} from '../data/seedData';
import {
  exportSessionsToCsv,
  formatDateReadable,
  formatMinutes,
  getDateRangeKeys,
  getPresenceMinutes,
  isStudySession,
} from '../utils/analytics';

interface SessionHistoryPageProps {
  sessions: StudySession[];
  onSelectSession: (session: StudySession) => void;
  onAddSession: (session: StudySession) => void;
}

type DateFilter = 'all' | 'today' | 'week' | 'month' | 'custom';
type SortOption = 'date-desc' | 'date-asc' | 'duration-desc' | 'focus-desc' | 'subject-asc';
type ViewMode = 'table' | 'cards' | 'calendar';

export function SessionHistoryPage({
  sessions,
  onSelectSession,
  onAddSession,
}: SessionHistoryPageProps) {
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | SessionStatus>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | SessionType>('all');
  const [sortBy, setSortBy] = useState<SortOption>('date-desc');
  const [viewMode, setViewMode] = useState<ViewMode>('table');

  // Calendar state
  const [calendarCursor, setCalendarCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [calendarSelectedDate, setCalendarSelectedDate] = useState<string>(
    toLocalDateKey(new Date())
  );

  // Manual session modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [draftDate, setDraftDate] = useState(toLocalDateKey(new Date()));
  const [draftTime, setDraftTime] = useState('14:00');
  const [draftDuration, setDraftDuration] = useState('25');
  const [draftSubject, setDraftSubject] = useState<string>(SUBJECTS[0]);
  const [draftType, setDraftType] = useState<SessionType>('Pomodoro');
  const [draftStatus, setDraftStatus] = useState<SessionStatus>('completed');
  const [draftNotes, setDraftNotes] = useState('');

  const availableSubjects = useMemo(() => {
    const set = new Set<string>(SUBJECTS);
    sessions.forEach((s) => set.add(s.subject));
    return Array.from(set).sort();
  }, [sessions]);

  const filtered = useMemo(() => {
    const todayKey = toLocalDateKey(new Date());
    const weekKeys = new Set(getDateRangeKeys(7));
    const monthKeys = new Set(getDateRangeKeys(30));
    const q = search.trim().toLowerCase();

    const list = sessions.filter((s) => {
      if (dateFilter === 'today' && s.date !== todayKey) return false;
      if (dateFilter === 'week' && !weekKeys.has(s.date)) return false;
      if (dateFilter === 'month' && !monthKeys.has(s.date)) return false;
      if (dateFilter === 'custom') {
        if (customStart && s.date < customStart) return false;
        if (customEnd && s.date > customEnd) return false;
      }
      if (subjectFilter !== 'all' && s.subject !== subjectFilter) return false;
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (typeFilter !== 'all' && s.sessionType !== typeFilter) return false;
      if (q) {
        const hay = `${s.subject} ${s.notes} ${s.sessionType} ${s.date}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'date-desc') {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return b.startTime.localeCompare(a.startTime);
      }
      if (sortBy === 'date-asc') {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return a.startTime.localeCompare(b.startTime);
      }
      if (sortBy === 'duration-desc') return b.durationMinutes - a.durationMinutes;
      if (sortBy === 'focus-desc')
        return (b.estimatedFocusScore ?? -1) - (a.estimatedFocusScore ?? -1);
      return a.subject.localeCompare(b.subject);
    });
  }, [
    sessions,
    dateFilter,
    customStart,
    customEnd,
    subjectFilter,
    statusFilter,
    typeFilter,
    search,
    sortBy,
  ]);

  const totalStudyMin = useMemo(
    () => filtered.filter(isStudySession).reduce((sum, s) => sum + s.durationMinutes, 0),
    [filtered]
  );

  // Build calendar month cells
  const calendarCells = useMemo(() => {
    const year = calendarCursor.getFullYear();
    const month = calendarCursor.getMonth();
    const firstDayWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const byDate = new Map<string, {minutes: number; count: number}>();
    filtered.forEach((s) => {
      if (!isStudySession(s)) return;
      const cur = byDate.get(s.date) ?? {minutes: 0, count: 0};
      cur.minutes += s.durationMinutes;
      cur.count += 1;
      byDate.set(s.date, cur);
    });

    const cells: Array<{
      dateKey: string | null;
      dayNum?: number;
      minutes?: number;
      count?: number;
    }> = [];
    for (let i = 0; i < firstDayWeekday; i++) {
      cells.push({dateKey: null});
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const info = byDate.get(dateKey) ?? {minutes: 0, count: 0};
      cells.push({dateKey, dayNum: day, minutes: info.minutes, count: info.count});
    }
    return cells;
  }, [calendarCursor, filtered]);

  const selectedCalendarSessions = useMemo(
    () => filtered.filter((s) => s.date === calendarSelectedDate),
    [filtered, calendarSelectedDate]
  );

  const resetFilters = () => {
    setSearch('');
    setDateFilter('all');
    setCustomStart('');
    setCustomEnd('');
    setSubjectFilter('all');
    setStatusFilter('all');
    setTypeFilter('all');
    setSortBy('date-desc');
  };

  const handleSaveManual = (e: React.FormEvent) => {
    e.preventDefault();
    const duration = Math.max(1, Math.min(240, Number(draftDuration) || 25));
    const newSession: StudySession = {
      id: `manual-${Date.now()}`,
      date: draftDate,
      startTime: draftTime,
      endTime: addMinutesToTime(draftTime, duration),
      durationMinutes: duration,
      plannedMinutes: draftStatus === 'interrupted' ? Math.max(duration, 25) : duration,
      status: draftStatus,
      subject: draftType === 'Break' ? 'Break' : draftSubject,
      sessionType: draftType,
      estimatedFocusScore: draftStatus === 'break' ? null : draftStatus === 'completed' ? 84 : 66,
      estimatedDistractions: draftStatus === 'completed' ? 1 : draftStatus === 'break' ? 0 : 3,
      radarPresencePct: draftStatus === 'break' ? 20 : 90,
      cameraUsed: false,
      source: 'timer',
      notes: draftNotes.trim() || 'Manually logged study session.',
    };
    onAddSession(newSession);
    setShowAddModal(false);
    setDraftNotes('');
  };

  const hasActiveFilters =
    search !== '' ||
    dateFilter !== 'all' ||
    subjectFilter !== 'all' ||
    statusFilter !== 'all' ||
    typeFilter !== 'all';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-[26px] font-semibold tracking-[-0.025em] text-[var(--bt-text)]">
            Session History
          </h2>
          <p className="text-[13px] text-[var(--bt-muted)] mt-1 tabular-nums">
            {filtered.length} matching records · {formatMinutes(totalStudyMin)} study time
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => exportSessionsToCsv(filtered)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-[13px] font-medium bt-btn-secondary"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-semibold bt-btn-primary"
          >
            <Plus className="w-4 h-4" />
            <span>Log Session</span>
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="p-4 rounded-2xl bt-surface space-y-3">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--bt-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by subject, notes, date, or type..."
              className="w-full pl-10 pr-4 py-2 rounded-xl text-[13px] bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] text-[var(--bt-text)] focus:outline-none focus:ring-2 focus:ring-[var(--bt-accent)]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value as DateFilter)}
              aria-label="Filter by date range"
              className="px-3 py-2 rounded-xl text-[13px] bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] text-[var(--bt-text)]"
            >
              <option value="all">All dates</option>
              <option value="today">Today</option>
              <option value="week">Last 7 days</option>
              <option value="month">Last 30 days</option>
              <option value="custom">Custom range</option>
            </select>

            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              aria-label="Filter by subject"
              className="px-3 py-2 rounded-xl text-[13px] bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] text-[var(--bt-text)]"
            >
              <option value="all">All subjects</option>
              {availableSubjects.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | SessionStatus)}
              aria-label="Filter by status"
              className="px-3 py-2 rounded-xl text-[13px] bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] text-[var(--bt-text)]"
            >
              <option value="all">All statuses</option>
              <option value="completed">Completed</option>
              <option value="interrupted">Interrupted</option>
              <option value="break">Break</option>
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'all' | SessionType)}
              aria-label="Filter by session type"
              className="px-3 py-2 rounded-xl text-[13px] bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] text-[var(--bt-text)]"
            >
              <option value="all">All types</option>
              <option value="Pomodoro">Pomodoro</option>
              <option value="Deep Work">Deep Work</option>
              <option value="Review">Review</option>
              <option value="Break">Break</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort sessions"
              className="px-3 py-2 rounded-xl text-[13px] bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] text-[var(--bt-text)]"
            >
              <option value="date-desc">Newest first</option>
              <option value="date-asc">Oldest first</option>
              <option value="duration-desc">Longest duration</option>
              <option value="focus-desc">Highest est. focus</option>
              <option value="subject-asc">Subject (A–Z)</option>
            </select>

            {/* View mode toggle */}
            <div className="inline-flex items-center p-1 rounded-xl bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)]">
              {(
                [
                  {id: 'table', icon: List, label: 'Table view'},
                  {id: 'cards', icon: LayoutGrid, label: 'Cards view'},
                  {id: 'calendar', icon: Calendar, label: 'Calendar view'},
                ] as const
              ).map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setViewMode(m.id)}
                    aria-label={m.label}
                    title={m.label}
                    className={`p-1.5 rounded-lg transition-colors ${
                      viewMode === m.id
                        ? 'bg-white text-[var(--bt-text)] shadow-xs dark:bg-[#56C8F5]/20 dark:text-[#56C8F5]'
                        : 'text-[var(--bt-muted)] hover:text-[var(--bt-text)]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {(dateFilter === 'custom' || hasActiveFilters) && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--bt-border)]">
            {dateFilter === 'custom' ? (
              <div className="flex flex-wrap items-center gap-2 text-[12px]">
                <label className="text-[var(--bt-muted)]">From</label>
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="px-2.5 py-1 rounded-lg bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] text-[var(--bt-text)]"
                />
                <label className="text-[var(--bt-muted)]">To</label>
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="px-2.5 py-1 rounded-lg bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] text-[var(--bt-text)]"
                />
              </div>
            ) : (
              <span className="text-[12px] text-[var(--bt-muted)]">
                Active filters applied
              </span>
            )}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-[12px] font-medium text-[var(--bt-accent)] hover:underline"
              >
                Reset filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="p-12 rounded-2xl bt-surface text-center space-y-3">
          <p className="text-[16px] font-semibold text-[var(--bt-text)]">
            No matching study sessions found
          </p>
          <p className="text-[13px] text-[var(--bt-muted)]">
            Try clearing your filters or log a new study block manually.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 rounded-lg text-[13px] font-medium bt-btn-secondary"
            >
              Clear Filters
            </button>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 rounded-lg text-[13px] font-semibold bt-btn-primary"
            >
              Log Session
            </button>
          </div>
        </div>
      ) : viewMode === 'calendar' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 p-6 rounded-2xl bt-surface">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-[16px] font-semibold text-[var(--bt-text)]">
                {calendarCursor.toLocaleDateString('en-US', {
                  month: 'long',
                  year: 'numeric',
                })}
              </h3>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setCalendarCursor(
                      new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() - 1, 1)
                    )
                  }
                  aria-label="Previous month"
                  className="p-1.5 rounded-lg bt-btn-secondary"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const now = new Date();
                    setCalendarCursor(new Date(now.getFullYear(), now.getMonth(), 1));
                    setCalendarSelectedDate(toLocalDateKey(now));
                  }}
                  className="px-2.5 py-1 rounded-lg text-[12px] font-medium bt-btn-secondary"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCalendarCursor(
                      new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() + 1, 1)
                    )
                  }
                  aria-label="Next month"
                  className="p-1.5 rounded-lg bt-btn-secondary"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2 mb-2 text-center text-[11px] font-medium text-[var(--bt-muted)]">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
              {calendarCells.map((cell, idx) => {
                if (!cell.dateKey) {
                  return <div key={`empty-${idx}`} className="aspect-square" />;
                }
                const active = (cell.minutes ?? 0) > 0;
                const isSelected = cell.dateKey === calendarSelectedDate;
                return (
                  <button
                    key={cell.dateKey}
                    type="button"
                    onClick={() => setCalendarSelectedDate(cell.dateKey!)}
                    className={`aspect-square rounded-xl p-1.5 flex flex-col justify-between text-left border transition-all ${
                      isSelected
                        ? 'border-[#FF9B83] bg-[#56C8F5]/16'
                        : active
                        ? 'border-[var(--bt-border)] bg-[#56C8F5]/10 hover:border-[var(--bt-border-strong)]'
                        : 'border-transparent bg-[var(--bt-bg-secondary)]/55 hover:border-[var(--bt-border)]'
                    }`}
                  >
                    <span className="font-mono text-[12px] font-semibold text-[var(--bt-text)] tabular-nums">
                      {cell.dayNum}
                    </span>
                    {active && (
                      <span className="font-mono text-[10px] text-[var(--bt-accent)] tabular-nums truncate">
                        {formatMinutes(cell.minutes ?? 0)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-4 p-6 rounded-2xl bt-surface space-y-4">
            <div>
              <p className="text-[12px] text-[var(--bt-muted)]">Selected Date</p>
              <h3 className="text-[17px] font-semibold text-[var(--bt-text)] mt-0.5">
                {formatDateReadable(calendarSelectedDate)}
              </h3>
            </div>
            {selectedCalendarSessions.length === 0 ? (
              <p className="text-[13px] text-[var(--bt-muted)] py-6 text-center">
                No sessions recorded for this day.
              </p>
            ) : (
              <div className="space-y-2.5">
                {selectedCalendarSessions.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onSelectSession(s)}
                    className="w-full text-left p-3.5 rounded-xl bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] hover:border-[var(--bt-border-strong)] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-semibold text-[var(--bt-text)] truncate">
                        {s.subject}
                      </span>
                      <span className="font-mono text-[12px] text-[var(--bt-accent)] tabular-nums shrink-0">
                        {s.durationMinutes}m
                      </span>
                    </div>
                    <p className="font-mono text-[11px] text-[var(--bt-muted)] tabular-nums mt-1">
                      {s.startTime} – {s.endTime} · {s.sessionType} · Presence {s.radarPresencePct}%
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelectSession(s)}
              className="text-left p-5 rounded-2xl bt-surface bt-surface-interactive space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[12px] text-[var(--bt-muted)] tabular-nums">
                    {formatDateReadable(s.date)} · {s.startTime}–{s.endTime}
                  </p>
                  <h3 className="text-[16px] font-semibold text-[var(--bt-text)] mt-0.5">
                    {s.subject}
                  </h3>
                </div>
                <span
                  className={`text-[12px] font-medium shrink-0 ${
                    s.status === 'completed'
                      ? 'text-[var(--bt-success)]'
                      : s.status === 'interrupted'
                      ? 'text-[var(--bt-warning)]'
                      : 'text-[var(--bt-muted)]'
                  }`}
                >
                  {s.status === 'completed'
                    ? 'Completed'
                    : s.status === 'interrupted'
                    ? 'Interrupted'
                    : 'Break'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--bt-border)] text-[12px]">
                <div>
                  <span className="block text-[var(--bt-muted)]">Duration</span>
                  <span className="font-mono font-semibold text-[var(--bt-text)] tabular-nums">
                    {s.durationMinutes}m/{s.plannedMinutes}m
                  </span>
                </div>
                <div>
                  <span className="block text-[var(--bt-muted)]">Presence</span>
                  <span className="font-mono font-semibold text-[var(--bt-teal)] tabular-nums">
                    {getPresenceMinutes(s)}m ({s.radarPresencePct}%)
                  </span>
                </div>
                <div>
                  <span className="block text-[var(--bt-muted)]">Est. Focus</span>
                  <span className="font-mono font-semibold text-[var(--bt-accent)] tabular-nums">
                    {s.estimatedFocusScore ?? '—'}
                  </span>
                </div>
              </div>
              {s.notes && (
                <p className="text-[12px] text-[var(--bt-muted)] line-clamp-2">{s.notes}</p>
              )}
            </button>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bt-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--bt-border)] bg-[var(--bt-bg-secondary)]/60 text-[11px] uppercase tracking-wider text-[var(--bt-muted)]">
                  <th className="py-3 px-5 font-medium">Date</th>
                  <th className="py-3 px-4 font-medium">Window</th>
                  <th className="py-3 px-4 font-medium">Subject / Type</th>
                  <th className="py-3 px-4 font-medium">Duration / Planned</th>
                  <th className="py-3 px-4 font-medium">Presence</th>
                  <th className="py-3 px-4 font-medium">Est. Focus</th>
                  <th className="py-3 px-5 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--bt-border)] text-[13px]">
                {filtered.map((s) => (
                  <tr
                    key={s.id}
                    onClick={() => onSelectSession(s)}
                    className="hover:bg-[var(--bt-bg-secondary)]/65 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-5 font-mono text-[var(--bt-muted)] tabular-nums whitespace-nowrap">
                      {formatDateReadable(s.date)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[var(--bt-muted)] tabular-nums whitespace-nowrap">
                      {s.startTime} – {s.endTime}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[var(--bt-text)] whitespace-nowrap">
                      {s.subject}{' '}
                      <span className="text-[11px] font-normal text-[var(--bt-muted)]">
                        · {s.sessionType}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[var(--bt-text)] tabular-nums whitespace-nowrap">
                      {s.durationMinutes}m / {s.plannedMinutes}m
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[var(--bt-teal)] tabular-nums whitespace-nowrap">
                      {getPresenceMinutes(s)}m ({s.radarPresencePct}%)
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[var(--bt-accent)] tabular-nums whitespace-nowrap">
                      {s.estimatedFocusScore !== null ? `${s.estimatedFocusScore}/100` : '—'}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <span
                        className={`text-[12px] font-medium ${
                          s.status === 'completed'
                            ? 'text-[var(--bt-success)]'
                            : s.status === 'interrupted'
                            ? 'text-[var(--bt-warning)]'
                            : 'text-[var(--bt-muted)]'
                        }`}
                      >
                        {s.status === 'completed'
                          ? 'Completed'
                          : s.status === 'interrupted'
                          ? 'Interrupted'
                          : 'Break'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Log Session Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050912]/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Log study session manually"
        >
          <form
            onSubmit={handleSaveManual}
            className="w-full max-w-md rounded-2xl bt-ai-surface overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--bt-border)]">
              <h3 className="text-[16px] font-semibold text-[var(--bt-text)]">
                Log Manual Session
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[var(--bt-muted)] hover:text-[var(--bt-text)] hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] text-[var(--bt-muted)] mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={draftDate}
                    onChange={(e) => setDraftDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-[13px] bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] text-[var(--bt-text)]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-[var(--bt-muted)] mb-1">
                    Start Time
                  </label>
                  <input
                    type="time"
                    required
                    value={draftTime}
                    onChange={(e) => setDraftTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-[13px] bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] text-[var(--bt-text)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] text-[var(--bt-muted)] mb-1">
                    Duration (min)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={240}
                    required
                    value={draftDuration}
                    onChange={(e) => setDraftDuration(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-[13px] font-mono bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] text-[var(--bt-text)]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-[var(--bt-muted)] mb-1">
                    Type
                  </label>
                  <select
                    value={draftType}
                    onChange={(e) => setDraftType(e.target.value as SessionType)}
                    className="w-full px-3 py-2 rounded-xl text-[13px] bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] text-[var(--bt-text)]"
                  >
                    <option value="Pomodoro">Pomodoro</option>
                    <option value="Deep Work">Deep Work</option>
                    <option value="Review">Review</option>
                    <option value="Break">Break</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] text-[var(--bt-muted)] mb-1">
                    Subject
                  </label>
                  <select
                    value={draftSubject}
                    onChange={(e) => setDraftSubject(e.target.value)}
                    disabled={draftType === 'Break'}
                    className="w-full px-3 py-2 rounded-xl text-[13px] bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] text-[var(--bt-text)] disabled:opacity-50"
                  >
                    {SUBJECTS.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] text-[var(--bt-muted)] mb-1">
                    Status
                  </label>
                  <select
                    value={draftStatus}
                    onChange={(e) => setDraftStatus(e.target.value as SessionStatus)}
                    className="w-full px-3 py-2 rounded-xl text-[13px] bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] text-[var(--bt-text)]"
                  >
                    <option value="completed">Completed</option>
                    <option value="interrupted">Interrupted</option>
                    <option value="break">Break</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[12px] text-[var(--bt-muted)] mb-1">
                  Notes
                </label>
                <textarea
                  rows={3}
                  value={draftNotes}
                  onChange={(e) => setDraftNotes(e.target.value)}
                  placeholder="Optional summary of what you worked on..."
                  className="w-full px-3 py-2 rounded-xl text-[13px] bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] text-[var(--bt-text)] resize-none"
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[var(--bt-border)] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 rounded-lg text-[13px] font-medium bt-btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-[13px] font-semibold bt-btn-primary"
              >
                Save Session
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

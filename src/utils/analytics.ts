import {StudyGoals, StudySession, SupabaseStudySession, TimeframeFilter} from '../types';
import {toLocalDateKey} from '../data/seedData';

export function isStudySession(session: StudySession): boolean {
  return session.status !== 'break' && session.sessionType !== 'Break';
}

export function formatMinutes(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const hrs = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function formatDateReadable(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const todayKey = toLocalDateKey(new Date());
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (dateStr === todayKey) return 'Today';
  if (dateStr === toLocalDateKey(yesterday)) return 'Yesterday';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
  });
}

export function formatRelativeSync(isoString: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoString).getTime()) / 1000));
  if (diffSec < 15) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
}

export function getDateRangeKeys(daysBack: number): string[] {
  const keys: string[] = [];
  const today = new Date();
  for (let i = daysBack - 1; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    keys.push(toLocalDateKey(d));
  }
  return keys;
}

export function getTimeframeDays(timeframe: TimeframeFilter): number {
  if (timeframe === 'today') return 1;
  if (timeframe === 'week') return 7;
  return 30;
}

export function getPresenceMinutes(session: StudySession): number {
  return Math.round((session.durationMinutes * session.radarPresencePct) / 100);
}

/**
 * Converts a frontend StudySession into the canonical Supabase-ready payload shape.
 */
export function toSupabaseSession(
  session: StudySession,
  deviceId = 'BT-RPI5-DEMO-01',
  userId: string | null = null
): SupabaseStudySession {
  const startedAt = new Date(`${session.date}T${session.startTime}:00`);
  const endedAt = new Date(startedAt.getTime() + session.durationMinutes * 60 * 1000);
  const durationSeconds = session.durationMinutes * 60;
  const presenceSeconds = Math.round((durationSeconds * session.radarPresencePct) / 100);

  return {
    session_id: session.id,
    device_id: deviceId,
    user_id: userId,
    started_at: Number.isNaN(startedAt.getTime())
      ? new Date().toISOString()
      : startedAt.toISOString(),
    ended_at: Number.isNaN(endedAt.getTime())
      ? new Date().toISOString()
      : endedAt.toISOString(),
    duration_seconds: durationSeconds,
    planned_duration_seconds: session.plannedMinutes * 60,
    completed: session.status === 'completed',
    presence_seconds: presenceSeconds,
    attention_estimate: session.estimatedFocusScore,
    camera_enabled: session.cameraUsed,
    created_at: Number.isNaN(endedAt.getTime())
      ? new Date().toISOString()
      : endedAt.toISOString(),
  };
}

export interface DashboardMetrics {
  todayMinutes: number;
  todayCompletedPomodoros: number;
  remainingMinutes: number;
  goalPercent: number;
  streakDays: number;
  weeklyMinutes: number;
  weeklyGoalPercent: number;
  avgFocusEstimate: number;
  avgSessionDuration: number;
  rangeMinutes: number;
  rangeSessionsCount: number;
  rangeCompletedPomodoros: number;
  rangeGoalTargetMinutes: number;
  rangeGoalPercent: number;
  rangeAvgFocus: number;
  rangeAvgPresencePct: number;
  totalDistractionsToday: number;
  rangeDistractions: number;
  avgDistractionsPerHour: number;
  completionRateWeek: number;
  completionRateRange: number;
}

export function computeDashboardMetrics(
  sessions: StudySession[],
  goals: StudyGoals,
  timeframe: TimeframeFilter = 'week'
): DashboardMetrics {
  const todayKey = toLocalDateKey(new Date());
  const weekKeys = new Set(getDateRangeKeys(7));
  const rangeDays = getTimeframeDays(timeframe);
  const rangeKeys = new Set(getDateRangeKeys(rangeDays));
  const studySessions = sessions.filter(isStudySession);

  const todayStudy = studySessions.filter((s) => s.date === todayKey);
  const todayMinutes = todayStudy.reduce((sum, s) => sum + s.durationMinutes, 0);
  const todayCompletedPomodoros = todayStudy.filter(
    (s) => s.status === 'completed' && s.sessionType === 'Pomodoro'
  ).length;
  const remainingMinutes = Math.max(0, goals.dailyMinutes - todayMinutes);
  const goalPercent =
    goals.dailyMinutes > 0
      ? Math.min(100, Math.round((todayMinutes / goals.dailyMinutes) * 100))
      : 0;

  const weekStudy = studySessions.filter((s) => weekKeys.has(s.date));
  const weeklyMinutes = weekStudy.reduce((sum, s) => sum + s.durationMinutes, 0);
  const weeklyGoalMinutes = goals.weeklyHours * 60;
  const weeklyGoalPercent =
    weeklyGoalMinutes > 0
      ? Math.min(100, Math.round((weeklyMinutes / weeklyGoalMinutes) * 100))
      : 0;

  const focusValues = weekStudy
    .map((s) => s.estimatedFocusScore)
    .filter((v): v is number => typeof v === 'number');
  const avgFocusEstimate =
    focusValues.length > 0
      ? Math.round(focusValues.reduce((a, b) => a + b, 0) / focusValues.length)
      : 0;

  // Range-scoped metrics driven by Today / This week / This month selector
  const rangeStudy = studySessions.filter((s) => rangeKeys.has(s.date));
  const rangeMinutes = rangeStudy.reduce((sum, s) => sum + s.durationMinutes, 0);
  const rangeSessionsCount = rangeStudy.length;
  const rangeCompletedPomodoros = rangeStudy.filter(
    (s) => s.status === 'completed' && s.sessionType === 'Pomodoro'
  ).length;
  const avgSessionDuration =
    rangeSessionsCount > 0 ? Math.round(rangeMinutes / rangeSessionsCount) : 0;
  const rangeGoalTargetMinutes =
    timeframe === 'today'
      ? goals.dailyMinutes
      : timeframe === 'week'
        ? weeklyGoalMinutes
        : Math.round((goals.weeklyHours / 7) * 30 * 60);
  const rangeGoalPercent =
    rangeGoalTargetMinutes > 0
      ? Math.min(100, Math.round((rangeMinutes / rangeGoalTargetMinutes) * 100))
      : 0;
  const rangeFocusValues = rangeStudy
    .map((s) => s.estimatedFocusScore)
    .filter((v): v is number => typeof v === 'number');
  const rangeAvgFocus =
    rangeFocusValues.length > 0
      ? Math.round(rangeFocusValues.reduce((a, b) => a + b, 0) / rangeFocusValues.length)
      : 0;
  const rangeAvgPresencePct =
    rangeStudy.length > 0
      ? Math.round(
          rangeStudy.reduce((sum, s) => sum + s.radarPresencePct, 0) / rangeStudy.length
        )
      : 0;

  const totalDistractionsToday = todayStudy.reduce(
    (sum, s) => sum + s.estimatedDistractions,
    0
  );
  const rangeDistractions = rangeStudy.reduce(
    (sum, s) => sum + s.estimatedDistractions,
    0
  );
  const avgDistractionsPerHour =
    rangeMinutes > 0 ? Number(((rangeDistractions / rangeMinutes) * 60).toFixed(1)) : 0;

  const weekCompleted = weekStudy.filter((s) => s.status === 'completed').length;
  const completionRateWeek =
    weekStudy.length > 0 ? Math.round((weekCompleted / weekStudy.length) * 100) : 0;

  const rangeCompleted = rangeStudy.filter((s) => s.status === 'completed').length;
  const completionRateRange =
    rangeStudy.length > 0 ? Math.round((rangeCompleted / rangeStudy.length) * 100) : 0;

  // Consecutive study streak ending today (or yesterday if nothing logged yet today)
  const activeDates = new Set(studySessions.map((s) => s.date));
  let streakDays = 0;
  const cursor = new Date();
  if (!activeDates.has(toLocalDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (activeDates.has(toLocalDateKey(cursor))) {
    streakDays++;
    cursor.setDate(cursor.getDate() - 1);
  }

  return {
    todayMinutes,
    todayCompletedPomodoros,
    remainingMinutes,
    goalPercent,
    streakDays,
    weeklyMinutes,
    weeklyGoalPercent,
    avgFocusEstimate,
    avgSessionDuration,
    rangeMinutes,
    rangeSessionsCount,
    rangeCompletedPomodoros,
    rangeGoalTargetMinutes,
    rangeGoalPercent,
    rangeAvgFocus,
    rangeAvgPresencePct,
    totalDistractionsToday,
    rangeDistractions,
    avgDistractionsPerHour,
    completionRateWeek,
    completionRateRange,
  };
}

export interface DailyChartPoint {
  date: string;
  label: string;
  shortLabel: string;
  minutes: number;
  hours: number;
  sessions: number;
  completed: number;
  interrupted: number;
  avgFocus: number;
  completionRate: number;
}

export function buildDailySeries(sessions: StudySession[], days: number): DailyChartPoint[] {
  const keys = getDateRangeKeys(days);
  const studySessions = sessions.filter(isStudySession);

  return keys.map((dateKey) => {
    const [y, m, d] = dateKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const matching = studySessions.filter((s) => s.date === dateKey);
    const minutes = matching.reduce((sum, s) => sum + s.durationMinutes, 0);
    const completed = matching.filter((s) => s.status === 'completed').length;
    const interrupted = matching.filter((s) => s.status === 'interrupted').length;
    const focusArr = matching
      .map((s) => s.estimatedFocusScore)
      .filter((v): v is number => typeof v === 'number');
    const avgFocus =
      focusArr.length > 0
        ? Math.round(focusArr.reduce((a, b) => a + b, 0) / focusArr.length)
        : 0;

    return {
      date: dateKey,
      label: dt.toLocaleDateString('en-US', {weekday: 'short', month: 'short', day: 'numeric'}),
      shortLabel:
        days <= 7
          ? dt.toLocaleDateString('en-US', {weekday: 'short'})
          : dt.toLocaleDateString('en-US', {month: 'numeric', day: 'numeric'}),
      minutes,
      hours: Number((minutes / 60).toFixed(2)),
      sessions: matching.length,
      completed,
      interrupted,
      avgFocus,
      completionRate:
        matching.length > 0 ? Math.round((completed / matching.length) * 100) : 0,
    };
  });
}

export interface HourlyActivityPoint {
  hour: string;
  hourNum: number;
  minutes: number;
  avgFocus: number;
  sessions: number;
}

export function buildHourlyActivity(
  sessions: StudySession[],
  targetDate?: string
): HourlyActivityPoint[] {
  const filtered = sessions.filter(
    (s) => isStudySession(s) && (!targetDate || s.date === targetDate)
  );
  const buckets = new Map<
    number,
    {minutes: number; focusSum: number; focusCount: number; sessions: number}
  >();

  for (let h = 7; h <= 22; h++) {
    buckets.set(h, {minutes: 0, focusSum: 0, focusCount: 0, sessions: 0});
  }

  for (const s of filtered) {
    const startH = Number(s.startTime.split(':')[0]);
    const clamped = Math.max(7, Math.min(22, startH));
    const bucket = buckets.get(clamped);
    if (!bucket) continue;
    bucket.minutes += s.durationMinutes;
    bucket.sessions += 1;
    if (typeof s.estimatedFocusScore === 'number') {
      bucket.focusSum += s.estimatedFocusScore;
      bucket.focusCount += 1;
    }
  }

  return Array.from(buckets.entries()).map(([hourNum, b]) => {
    const suffix = hourNum >= 12 ? 'pm' : 'am';
    const displayH = hourNum % 12 === 0 ? 12 : hourNum % 12;
    return {
      hour: `${displayH}${suffix}`,
      hourNum,
      minutes: b.minutes,
      avgFocus: b.focusCount > 0 ? Math.round(b.focusSum / b.focusCount) : 0,
      sessions: b.sessions,
    };
  });
}

export interface BreakdownItem {
  name: string;
  minutes: number;
  sessions: number;
  percentage: number;
  color: string;
}

const CHART_COLORS = [
  '#56C8F5',
  '#8CE4E8',
  '#66D6A5',
  '#FF9B83',
  '#F3C46E',
  '#6E86A6',
];

export function buildSubjectBreakdown(sessions: StudySession[]): BreakdownItem[] {
  const study = sessions.filter(isStudySession);
  const map = new Map<string, {minutes: number; sessions: number}>();

  for (const s of study) {
    const cur = map.get(s.subject) ?? {minutes: 0, sessions: 0};
    cur.minutes += s.durationMinutes;
    cur.sessions += 1;
    map.set(s.subject, cur);
  }

  const total = Array.from(map.values()).reduce((sum, v) => sum + v.minutes, 0);

  return Array.from(map.entries())
    .sort((a, b) => b[1].minutes - a[1].minutes)
    .map(([name, v], idx) => ({
      name,
      minutes: v.minutes,
      sessions: v.sessions,
      percentage: total > 0 ? Math.round((v.minutes / total) * 100) : 0,
      color: CHART_COLORS[idx % CHART_COLORS.length],
    }));
}

export function exportSessionsToCsv(sessions: StudySession[]): void {
  const headers = [
    'Date',
    'Start Time',
    'End Time',
    'Duration (min)',
    'Planned (min)',
    'Status',
    'Subject',
    'Type',
    'Est. Focus Score',
    'Est. Distractions',
    'Radar Presence (%)',
    'Presence Duration (min)',
    'Camera Signal Used',
    'Source',
    'Notes',
  ];

  const escape = (val: string | number | boolean | null) => {
    const str = val === null ? '' : String(val);
    return `"${str.replace(/"/g, '""')}"`;
  };

  const rows = sessions.map((s) =>
    [
      s.date,
      s.startTime,
      s.endTime,
      s.durationMinutes,
      s.plannedMinutes,
      s.status,
      s.subject,
      s.sessionType,
      s.estimatedFocusScore,
      s.estimatedDistractions,
      s.radarPresencePct,
      getPresenceMinutes(s),
      s.cameraUsed,
      s.source,
      s.notes,
    ]
      .map(escape)
      .join(',')
  );

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `beyondtime-sessions-${toLocalDateKey(new Date())}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

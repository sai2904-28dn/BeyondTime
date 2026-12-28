import {useMemo, useState} from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  Check,
  Clock,
  Cpu,
  Flame,
  Pencil,
  Play,
  Radar,
  Target,
  Timer,
  TrendingUp,
} from 'lucide-react';
import {
  AppSettings,
  DeviceState,
  PageId,
  StudySession,
  TimeframeFilter,
} from '../types';
import {
  buildDailySeries,
  buildHourlyActivity,
  computeDashboardMetrics,
  formatDateReadable,
  formatMinutes,
  formatRelativeSync,
  getTimeframeDays,
  isStudySession,
} from '../utils/analytics';
import {toLocalDateKey} from '../data/seedData';
import {ActivityRing} from '../components/ActivityRing';
import {ConsistencyHeatmap} from '../components/ConsistencyHeatmap';

interface DashboardPageProps {
  sessions: StudySession[];
  settings: AppSettings;
  device: DeviceState;
  isDark: boolean;
  onUpdateDailyGoal: (minutes: number) => void;
  onNavigate: (page: PageId) => void;
  onSelectSession: (session: StudySession) => void;
  onOpenTimer: () => void;
}

const TIMEFRAME_OPTIONS: Array<{id: TimeframeFilter; label: string}> = [
  {id: 'today', label: 'Today'},
  {id: 'week', label: 'This week'},
  {id: 'month', label: 'This month'},
];

export function DashboardPage({
  sessions,
  settings,
  device,
  isDark,
  onUpdateDailyGoal,
  onNavigate,
  onSelectSession,
  onOpenTimer,
}: DashboardPageProps) {
  const [timeframe, setTimeframe] = useState<TimeframeFilter>('week');
  const [selectedDay, setSelectedDay] = useState<string>(toLocalDateKey(new Date()));
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(String(settings.goals.dailyMinutes));

  const rangeDays = getTimeframeDays(timeframe);
  const metrics = useMemo(
    () => computeDashboardMetrics(sessions, settings.goals, timeframe),
    [sessions, settings.goals, timeframe]
  );

  const weeklySeries = useMemo(() => buildDailySeries(sessions, 7), [sessions]);
  const trendSeries = useMemo(
    () => buildDailySeries(sessions, timeframe === 'today' ? 7 : rangeDays),
    [sessions, timeframe, rangeDays]
  );
  const heatmapDays = useMemo(() => buildDailySeries(sessions, 28), [sessions]);

  const hourlyDaySeries = useMemo(
    () => buildHourlyActivity(sessions, selectedDay),
    [sessions, selectedDay]
  );

  const daySessionsCount = useMemo(
    () => sessions.filter((s) => isStudySession(s) && s.date === selectedDay).length,
    [sessions, selectedDay]
  );

  const dayMinutesTotal = useMemo(
    () =>
      sessions
        .filter((s) => isStudySession(s) && s.date === selectedDay)
        .reduce((sum, s) => sum + s.durationMinutes, 0),
    [sessions, selectedDay]
  );

  const recentSessions = useMemo(() => sessions.slice(0, 6), [sessions]);

  const firstName = settings.profile.name.split(' ')[0] || 'Student';
  const formattedToday = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const timeframeLabel =
    timeframe === 'today'
      ? 'Today'
      : timeframe === 'week'
      ? 'Past 7 days'
      : 'Past 30 days';

  const commitGoal = () => {
    const parsed = Number(goalDraft);
    if (Number.isFinite(parsed) && parsed >= 30 && parsed <= 720) {
      onUpdateDailyGoal(Math.round(parsed));
    } else {
      setGoalDraft(String(settings.goals.dailyMinutes));
    }
    setEditingGoal(false);
  };

  const gridStroke = isDark ? 'rgba(154,170,192,0.12)' : 'rgba(11,18,32,0.08)';
  const tickColor = isDark ? '#9AAAC0' : '#52627A';
  const tooltipStyle = {
    backgroundColor: isDark ? '#111C2E' : '#FFFFFF',
    borderColor: isDark ? 'rgba(86,200,245,0.28)' : 'rgba(11,18,32,0.12)',
    borderRadius: 12,
    fontSize: 12,
    color: isDark ? '#F5F8FC' : '#0B1220',
  };

  const deviceStatusMeta =
    device.connectionState === 'connected'
      ? {label: 'Connected (Demo)', color: 'text-[var(--bt-success)]', dot: 'bg-[#66D6A5]'}
      : device.connectionState === 'synchronizing'
      ? {label: 'Synchronizing (Demo)', color: 'text-[var(--bt-accent)]', dot: 'bg-[#56C8F5]'}
      : device.connectionState === 'error'
      ? {label: 'Connection error (Demo)', color: 'text-[var(--bt-coral)]', dot: 'bg-[#FF9B83]'}
      : {label: 'Disconnected (Demo)', color: 'text-[var(--bt-muted)]', dot: 'bg-[#9AAAC0]'};

  return (
    <div className="space-y-6">
      {/* Header row with greeting & timeframe switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-medium text-[var(--bt-muted)]">
            {formattedToday}
          </p>
          <h2 className="text-[26px] sm:text-[30px] font-semibold tracking-[-0.025em] text-[var(--bt-text)] mt-0.5">
            Welcome back, {firstName}
          </h2>
          <p className="text-[13px] text-[var(--bt-muted)] mt-1">
            Showing simulated sample study data — metrics update live when you log a demo timer block.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Dashboard timeframe"
          className="inline-flex items-center p-1 rounded-xl bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] self-start md:self-auto"
        >
          {TIMEFRAME_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={timeframe === opt.id}
              onClick={() => setTimeframe(opt.id)}
              className={`px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap ${
                timeframe === opt.id
                  ? 'bg-white text-[var(--bt-text)] shadow-xs border border-[var(--bt-border)] dark:bg-[#56C8F5]/18 dark:text-[#56C8F5] dark:border-[#56C8F5]/35'
                  : 'text-[var(--bt-muted)] border border-transparent hover:text-[var(--bt-text)]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bt-surface">
          <div className="flex items-center justify-between text-[12px] text-[var(--bt-muted)]">
            <span>Total Study Time ({timeframeLabel})</span>
            <Clock className="w-4 h-4 text-[var(--bt-accent)]" />
          </div>
          <p className="font-mono text-[28px] font-semibold tracking-tight text-[var(--bt-text)] tabular-nums mt-2">
            {formatMinutes(metrics.rangeMinutes)}
          </p>
          <p className="text-[12px] text-[var(--bt-muted)] mt-1 tabular-nums">
            {metrics.rangeSessionsCount} sessions logged · {metrics.completionRateRange}% completed
          </p>
        </div>

        <div className="p-5 rounded-2xl bt-surface">
          <div className="flex items-center justify-between text-[12px] text-[var(--bt-muted)]">
            <span>Completed Pomodoros ({timeframeLabel})</span>
            <Timer className="w-4 h-4 text-[var(--bt-teal)]" />
          </div>
          <p className="font-mono text-[28px] font-semibold tracking-tight text-[var(--bt-text)] tabular-nums mt-2">
            {metrics.rangeCompletedPomodoros}
          </p>
          <p className="text-[12px] text-[var(--bt-muted)] mt-1 tabular-nums">
            {metrics.todayCompletedPomodoros} finished today · Goal {settings.goals.dailyPomodoros}/day
          </p>
        </div>

        <div className="p-5 rounded-2xl bt-surface">
          <div className="flex items-center justify-between text-[12px] text-[var(--bt-muted)]">
            <span>Daily Goal Progress</span>
            <Target className="w-4 h-4 text-[var(--bt-success)]" />
          </div>
          <p className="font-mono text-[28px] font-semibold tracking-tight text-[var(--bt-text)] tabular-nums mt-2">
            {metrics.goalPercent}%
          </p>
          <p className="text-[12px] text-[var(--bt-muted)] mt-1 tabular-nums">
            {formatMinutes(metrics.todayMinutes)} / {formatMinutes(settings.goals.dailyMinutes)} today
          </p>
        </div>

        <div className="p-5 rounded-2xl bt-surface">
          <div className="flex items-center justify-between text-[12px] text-[var(--bt-muted)]">
            <span>Current Study Streak</span>
            <Flame className="w-4 h-4 text-[var(--bt-coral)]" />
          </div>
          <p className="font-mono text-[28px] font-semibold tracking-tight text-[var(--bt-text)] tabular-nums mt-2">
            {metrics.streakDays} {metrics.streakDays === 1 ? 'day' : 'days'}
          </p>
          <p className="text-[12px] text-[var(--bt-muted)] mt-1">
            Consecutive active study days
          </p>
        </div>

        <div className="p-5 rounded-2xl bt-surface">
          <div className="flex items-center justify-between text-[12px] text-[var(--bt-muted)]">
            <span>Weekly Study Time</span>
            <TrendingUp className="w-4 h-4 text-[var(--bt-accent)]" />
          </div>
          <p className="font-mono text-[28px] font-semibold tracking-tight text-[var(--bt-text)] tabular-nums mt-2">
            {formatMinutes(metrics.weeklyMinutes)}
          </p>
          <p className="text-[12px] text-[var(--bt-muted)] mt-1 tabular-nums">
            {metrics.weeklyGoalPercent}% of {settings.goals.weeklyHours}h weekly target
          </p>
        </div>

        <div className="p-5 rounded-2xl bt-surface">
          <div className="flex items-center justify-between text-[12px] text-[var(--bt-muted)]">
            <span>Avg Session Duration ({timeframeLabel})</span>
            <Clock className="w-4 h-4 text-[var(--bt-teal)]" />
          </div>
          <p className="font-mono text-[28px] font-semibold tracking-tight text-[var(--bt-text)] tabular-nums mt-2">
            {metrics.avgSessionDuration}m
          </p>
          <p className="text-[12px] text-[var(--bt-muted)] mt-1 tabular-nums">
            Est. presence {metrics.rangeAvgPresencePct}% (demo sensor)
          </p>
        </div>
      </div>

      {/* Editable Daily Goal Progress Bar */}
      <div className="p-5 rounded-2xl bt-surface">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <h3 className="text-[14px] font-semibold text-[var(--bt-text)]">
              Daily Study Goal
            </h3>
            <p className="text-[12px] text-[var(--bt-muted)] tabular-nums">
              {metrics.remainingMinutes > 0
                ? `${formatMinutes(metrics.remainingMinutes)} remaining to reach today's target`
                : 'Daily target reached — great consistency!'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {editingGoal ? (
              <>
                <input
                  type="number"
                  min={30}
                  max={720}
                  step={15}
                  value={goalDraft}
                  onChange={(e) => setGoalDraft(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && commitGoal()}
                  aria-label="Daily goal in minutes"
                  className="w-24 px-2.5 py-1.5 rounded-lg text-[13px] font-mono bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] text-[var(--bt-text)]"
                />
                <span className="text-[12px] text-[var(--bt-muted)]">min</span>
                <button
                  type="button"
                  onClick={commitGoal}
                  className="p-1.5 rounded-lg bt-btn-primary"
                  aria-label="Save daily goal"
                >
                  <Check className="w-4 h-4" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setGoalDraft(String(settings.goals.dailyMinutes));
                  setEditingGoal(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium bt-btn-secondary"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Goal ({settings.goals.dailyMinutes}m)</span>
              </button>
            )}
          </div>
        </div>
        <div className="h-3 rounded-full bg-[var(--bt-bg-secondary)] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#56C8F5] transition-all duration-500"
            style={{width: `${metrics.goalPercent}%`}}
          />
        </div>
      </div>

      {/* Activity Rings + Current Demo Device Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <ActivityRing
          label="Goal Completion"
          value={metrics.rangeGoalPercent}
          displayValue={`${metrics.rangeGoalPercent}%`}
          subtitle={`${formatMinutes(metrics.rangeMinutes)} of ${formatMinutes(metrics.rangeGoalTargetMinutes)}`}
          statusText={metrics.rangeGoalPercent >= 100 ? 'Target Met' : timeframeLabel}
          color="#56C8F5"
          trackColor={isDark ? 'rgba(86,200,245,0.14)' : 'rgba(11,127,179,0.12)'}
          compact
          onClick={() => onNavigate('history')}
        />
        <ActivityRing
          label="Completion Rate"
          value={metrics.completionRateRange}
          displayValue={`${metrics.completionRateRange}%`}
          subtitle={`${metrics.rangeSessionsCount} blocks in ${timeframeLabel.toLowerCase()}`}
          statusText={metrics.completionRateRange >= 80 ? 'Strong' : 'Building'}
          color="#66D6A5"
          trackColor={isDark ? 'rgba(102,214,165,0.14)' : 'rgba(15,138,95,0.12)'}
          compact
          onClick={() => onNavigate('insights')}
        />
        <ActivityRing
          label="Est. Focus Signal"
          value={metrics.rangeAvgFocus}
          displayValue={`${metrics.rangeAvgFocus}`}
          subtitle="Simulated proxy score (0–100)"
          statusText="Demo Signal"
          color="#FF9B83"
          trackColor={isDark ? 'rgba(255,155,131,0.14)' : 'rgba(212,93,68,0.12)'}
          compact
          onClick={() => onNavigate('insights')}
        />

        {/* Current Device Status Card */}
        <div className="p-5 rounded-2xl bt-surface flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[13px] font-semibold text-[var(--bt-text)]">
                Current Device Status
              </p>
              <p className={`inline-flex items-center gap-1.5 text-[12px] font-medium mt-1 ${deviceStatusMeta.color}`}>
                <span className={`w-2 h-2 rounded-full ${deviceStatusMeta.dot}`} />
                {deviceStatusMeta.label}
              </p>
            </div>
            <Cpu className="w-5 h-5 text-[var(--bt-accent)] shrink-0" />
          </div>

          <div className="space-y-2 text-[12px] border-y border-[var(--bt-border)] py-3">
            <div className="flex items-center justify-between">
              <span className="text-[var(--bt-muted)] inline-flex items-center gap-1.5">
                <Radar className="w-3.5 h-3.5" /> LD2410C Radar
              </span>
              <span className="text-[var(--bt-text)] font-medium capitalize">
                {device.radarState}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--bt-muted)]">Camera Mode</span>
              <span className="text-[var(--bt-text)] font-medium">
                {settings.privacy.cameraAnalysisEnabled ? 'Optional On (Local)' : 'Off'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--bt-muted)]">Last Sync</span>
              <span className="font-mono text-[var(--bt-text)] tabular-nums">
                {formatRelativeSync(device.lastSyncedAt)}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onOpenTimer}
              className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--bt-accent)] hover:underline"
            >
              <Play className="w-3 h-3 fill-current" /> Demo timer
            </button>
            <button
              type="button"
              onClick={() => onNavigate('device')}
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--bt-muted)] hover:text-[var(--bt-text)]"
            >
              Manage <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Weekly 7-Day Activity & Productivity Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-6 rounded-2xl bt-surface">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div>
              <h3 className="text-[15px] font-semibold text-[var(--bt-text)]">
                Weekly Activity (Last 7 Days)
              </h3>
              <p className="text-[12px] text-[var(--bt-muted)]">
                Total minutes studied per day
              </p>
            </div>
            <span className="font-mono text-[12px] text-[var(--bt-accent)] tabular-nums">
              {formatMinutes(metrics.weeklyMinutes)}
            </span>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklySeries} margin={{top: 6, right: 6, left: -18, bottom: 0}}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="shortLabel"
                  tick={{fill: tickColor, fontSize: 12}}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{fill: tickColor, fontSize: 12}}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(val: unknown) => [`${Number(val ?? 0)} min`, 'Study Time']}
                />
                <Bar dataKey="minutes" radius={[8, 8, 0, 0]} maxBarSize={38}>
                  {weeklySeries.map((entry) => (
                    <Cell
                      key={entry.date}
                      fill={
                        entry.minutes >= settings.goals.dailyMinutes
                          ? '#56C8F5'
                          : isDark
                          ? '#2C496F'
                          : '#9ADCF4'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-6 rounded-2xl bt-surface">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div>
              <h3 className="text-[15px] font-semibold text-[var(--bt-text)]">
                Estimated Focus Trend ({timeframe === 'month' ? '30 Days' : '7 Days'})
              </h3>
              <p className="text-[12px] text-[var(--bt-muted)]">
                Simulated daily behavioral proxy average (0–100)
              </p>
            </div>
            <span className="font-mono text-[12px] text-[var(--bt-teal)] tabular-nums">
              Avg {metrics.rangeAvgFocus}/100
            </span>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendSeries} margin={{top: 6, right: 6, left: -18, bottom: 0}}>
                <defs>
                  <linearGradient id="btFocusArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8CE4E8" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#8CE4E8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="shortLabel"
                  tick={{fill: tickColor, fontSize: 11}}
                  axisLine={false}
                  tickLine={false}
                  interval={timeframe === 'month' ? 4 : 0}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{fill: tickColor, fontSize: 12}}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(val: unknown) => [`${Number(val ?? 0)} / 100`, 'Est. Focus']}
                />
                <Area
                  type="monotone"
                  dataKey="avgFocus"
                  stroke="#8CE4E8"
                  strokeWidth={2.2}
                  fill="url(#btFocusArea)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Consistency Heatmap + Day Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 p-6 rounded-2xl bt-surface">
          <h3 className="text-[15px] font-semibold text-[var(--bt-text)] mb-1">
            28-Day Consistency Heatmap
          </h3>
          <p className="text-[12px] text-[var(--bt-muted)] mb-5">
            Select a date to inspect its hourly focus blocks
          </p>
          <ConsistencyHeatmap
            days={heatmapDays}
            goalMinutes={settings.goals.dailyMinutes}
            selectedDate={selectedDay}
            onSelectDate={setSelectedDay}
          />
        </div>

        <div className="lg:col-span-7 p-6 rounded-2xl bt-surface">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h3 className="text-[15px] font-semibold text-[var(--bt-text)]">
                Hourly Study Timeline · {formatDateReadable(selectedDay)}
              </h3>
              <p className="text-[12px] text-[var(--bt-muted)] tabular-nums">
                {formatMinutes(dayMinutesTotal)} across {daySessionsCount}{' '}
                {daySessionsCount === 1 ? 'session' : 'sessions'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedDay(toLocalDateKey(new Date()))}
              className="text-[12px] font-medium text-[var(--bt-accent)] hover:underline"
            >
              Jump to Today
            </button>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlyDaySeries} margin={{top: 4, right: 4, left: -20, bottom: 0}}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="hour"
                  tick={{fill: tickColor, fontSize: 11}}
                  axisLine={false}
                  tickLine={false}
                  interval={1}
                />
                <YAxis
                  tick={{fill: tickColor, fontSize: 11}}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(val: unknown) => [`${Number(val ?? 0)} min`, 'Studied']}
                />
                <Bar dataKey="minutes" fill="#56C8F5" radius={[6, 6, 0, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Sessions */}
      <div className="p-6 rounded-2xl bt-surface">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-[15px] font-semibold text-[var(--bt-text)]">
              Recent Sessions
            </h3>
            <p className="text-[12px] text-[var(--bt-muted)]">
              Click any session to inspect notes, presence duration, and signal details
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--bt-accent)] hover:underline whitespace-nowrap"
          >
            <span>View All Sessions</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--bt-border)] text-[11px] uppercase tracking-wider text-[var(--bt-muted)]">
                <th className="py-2.5 pr-4 font-medium">Date &amp; Time</th>
                <th className="py-2.5 px-4 font-medium">Subject</th>
                <th className="py-2.5 px-4 font-medium">Duration</th>
                <th className="py-2.5 px-4 font-medium">Presence</th>
                <th className="py-2.5 pl-4 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--bt-border)] text-[13px]">
              {recentSessions.map((s) => (
                <tr
                  key={s.id}
                  onClick={() => onSelectSession(s)}
                  className="hover:bg-[var(--bt-bg-secondary)]/65 cursor-pointer transition-colors"
                >
                  <td className="py-3 pr-4 font-mono tabular-nums text-[var(--bt-muted)] whitespace-nowrap">
                    {formatDateReadable(s.date)} · {s.startTime}
                  </td>
                  <td className="py-3 px-4 font-medium text-[var(--bt-text)] whitespace-nowrap">
                    {s.subject}{' '}
                    <span className="text-[11px] font-normal text-[var(--bt-muted)]">
                      ({s.sessionType})
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-[var(--bt-text)] whitespace-nowrap">
                    {s.durationMinutes}m / {s.plannedMinutes}m
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-[var(--bt-teal)] whitespace-nowrap">
                    {s.radarPresencePct}%
                  </td>
                  <td className="py-3 pl-4 text-right whitespace-nowrap">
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
    </div>
  );
}

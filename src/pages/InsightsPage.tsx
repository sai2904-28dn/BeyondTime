import {useMemo, useState} from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {Check, Copy, Info, Sparkles} from 'lucide-react';
import {AppSettings, StudySession} from '../types';
import {generateInsightsReport} from '../utils/insightsEngine';
import {formatMinutes} from '../utils/analytics';

interface InsightsPageProps {
  sessions: StudySession[];
  settings: AppSettings;
  isDark: boolean;
}

export function InsightsPage({sessions, settings, isDark}: InsightsPageProps) {
  const [rangeDays, setRangeDays] = useState<7 | 14 | 30>(30);
  const [copied, setCopied] = useState(false);

  const report = useMemo(
    () => generateInsightsReport(sessions, settings.goals, rangeDays),
    [sessions, settings.goals, rangeDays]
  );

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(report.summaryParagraph);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in restricted sandboxes
    }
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-medium text-[var(--bt-accent)]">
            Demo Rule-Based Insights
          </p>
          <h2 className="text-[26px] font-semibold tracking-[-0.025em] text-[var(--bt-text)] mt-0.5">
            AI Insights &amp; Study Patterns
          </h2>
          <p className="text-[13px] text-[var(--bt-muted)] mt-1">
            Transparent, formula-driven analysis generated locally from your session history—ready to connect to an AI backend later.
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-xl bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] self-start sm:self-auto">
          {([7, 14, 30] as const).map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => setRangeDays(days)}
              className={`px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap ${
                rangeDays === days
                  ? 'bg-white text-[var(--bt-text)] shadow-xs border border-[var(--bt-border)] dark:bg-[#56C8F5]/18 dark:text-[#56C8F5] dark:border-[#56C8F5]/35'
                  : 'text-[var(--bt-muted)] border border-transparent hover:text-[var(--bt-text)]'
              }`}
            >
              {days} Days
            </button>
          ))}
        </div>
      </div>

      {/* Summary Banner */}
      <div className="p-6 rounded-2xl bt-ai-surface space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-[13px] font-semibold text-[var(--bt-accent)]">
            <Sparkles className="w-4 h-4" />
            <span>Demonstration Study Summary ({rangeDays} Days)</span>
          </div>
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium bt-btn-secondary"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[var(--bt-success)]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Summary</span>
              </>
            )}
          </button>
        </div>
        <p className="text-[14px] sm:text-[15px] leading-relaxed text-[var(--bt-text)]">
          {report.summaryParagraph}
        </p>
        <div className="flex items-start gap-2.5 pt-3 border-t border-[var(--bt-border)] text-[12px] text-[var(--bt-muted)]">
          <Info className="w-4 h-4 text-[var(--bt-coral)] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Important limitation:</strong> These insights are calculated locally
            using transparent rules on simulated demo data. Focus scores and distraction
            estimates are illustrative proxy cues—not direct or scientific measurements of
            mental concentration. No paid AI API calls are used.
          </p>
        </div>
      </div>

      {/* Pattern Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bt-surface">
          <p className="text-[12px] text-[var(--bt-muted)]">Peak Focus Window</p>
          <p className="text-[19px] font-semibold text-[var(--bt-text)] mt-1.5 tabular-nums">
            {report.peakWindowLabel}
          </p>
          <p className="text-[12px] text-[var(--bt-accent)] mt-1 tabular-nums">
            {formatMinutes(report.peakWindowMinutes)} logged inside window
          </p>
        </div>

        <div className="p-5 rounded-2xl bt-surface">
          <p className="text-[12px] text-[var(--bt-muted)]">Study Consistency</p>
          <p className="font-mono text-[22px] font-semibold text-[var(--bt-text)] mt-1.5 tabular-nums">
            {report.activeDays} / {report.rangeDays} days
          </p>
          <p className="text-[12px] text-[var(--bt-success)] mt-1 tabular-nums">
            Daily goal hit on {report.goalHitDays} days
          </p>
        </div>

        <div className="p-5 rounded-2xl bt-surface">
          <p className="text-[12px] text-[var(--bt-muted)]">Average Duration</p>
          <p className="font-mono text-[22px] font-semibold text-[var(--bt-text)] mt-1.5 tabular-nums">
            {report.avgSessionMinutes}m
          </p>
          <p className="text-[12px] text-[var(--bt-muted)] mt-1 tabular-nums">
            Best type: {report.bestSessionType} ({report.bestSessionTypeCompletion}%)
          </p>
        </div>

        <div className="p-5 rounded-2xl bt-surface">
          <p className="text-[12px] text-[var(--bt-muted)]">Est. Focus / Presence</p>
          <p className="font-mono text-[22px] font-semibold text-[var(--bt-text)] mt-1.5 tabular-nums">
            {report.avgFocusEstimate}/100
          </p>
          <p className="text-[12px] text-[var(--bt-teal)] mt-1 tabular-nums">
            Avg radar presence: {report.avgPresencePct}% (demo)
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-6 rounded-2xl bt-surface">
          <h3 className="text-[15px] font-semibold text-[var(--bt-text)]">
            Output by Hour of Day
          </h3>
          <p className="text-[12px] text-[var(--bt-muted)] mb-5">
            Total minutes studied in each hour ({rangeDays}-day window)
          </p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={report.hourlyPattern}
                margin={{top: 6, right: 6, left: -18, bottom: 0}}
              >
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
                  formatter={(val: unknown) => [`${Number(val ?? 0)} min`, 'Total']}
                />
                <Bar dataKey="minutes" fill="#56C8F5" radius={[6, 6, 0, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-6 rounded-2xl bt-surface">
          <h3 className="text-[15px] font-semibold text-[var(--bt-text)]">
            Completion Rate Trend
          </h3>
          <p className="text-[12px] text-[var(--bt-muted)] mb-5">
            Percentage of planned blocks finished without stopping early
          </p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={report.completionSeries}
                margin={{top: 6, right: 6, left: -18, bottom: 0}}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="shortLabel"
                  tick={{fill: tickColor, fontSize: 11}}
                  axisLine={false}
                  tickLine={false}
                  interval={rangeDays > 14 ? 4 : 1}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{fill: tickColor, fontSize: 11}}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(val: unknown) => [`${Number(val ?? 0)}%`, 'Completion']}
                />
                <Bar dataKey="completionRate" radius={[6, 6, 0, 0]} maxBarSize={20}>
                  {report.completionSeries.map((pt) => (
                    <Cell
                      key={pt.date}
                      fill={
                        pt.completionRate >= 80
                          ? '#66D6A5'
                          : pt.completionRate >= 50
                          ? '#F3C46E'
                          : pt.sessions === 0
                          ? isDark
                            ? '#1E2D45'
                            : '#DDE6F1'
                          : '#FF9B83'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recommendations with transparent "How this was generated" notes */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[18px] font-semibold text-[var(--bt-text)]">
            Study Recommendations
          </h3>
          <span className="text-[12px] text-[var(--bt-muted)]">
            Weekdays: {formatMinutes(report.weekdayAvgMinutes)}/day · Weekends:{' '}
            {formatMinutes(report.weekendAvgMinutes)}/day
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {report.recommendations.map((rec) => (
            <article key={rec.id} className="p-6 rounded-2xl bt-surface space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--bt-accent)]">
                  {rec.category}
                </span>
                <span className="text-[11px] text-[var(--bt-muted)]">
                  {rec.impactLabel}
                </span>
              </div>
              <h4 className="text-[16px] font-semibold text-[var(--bt-text)]">
                {rec.title}
              </h4>
              <p className="text-[13px] leading-relaxed text-[var(--bt-muted)]">
                {rec.observation}
              </p>
              <div className="p-3.5 rounded-xl bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)] text-[13px] text-[var(--bt-text)]">
                <span className="font-semibold text-[var(--bt-teal)]">Suggested step: </span>
                {rec.action}
              </div>
              <p className="text-[11px] text-[var(--bt-muted)] leading-relaxed pt-1">
                {rec.howGenerated}
              </p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

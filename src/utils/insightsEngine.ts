import {StudyGoals, StudySession} from '../types';
import {
  buildDailySeries,
  buildHourlyActivity,
  buildSubjectBreakdown,
  formatMinutes,
  getDateRangeKeys,
  isStudySession,
} from './analytics';

export interface RecommendationItem {
  id: string;
  category: 'Schedule' | 'Pacing' | 'Consistency' | 'Balance';
  title: string;
  observation: string;
  action: string;
  impactLabel: string;
  howGenerated: string;
}

export interface InsightsReport {
  rangeDays: number;
  totalMinutes: number;
  totalSessions: number;
  avgSessionMinutes: number;
  activeDays: number;
  goalHitDays: number;
  completionRate: number;
  avgFocusEstimate: number;
  avgPresencePct: number;
  peakWindowLabel: string;
  peakWindowMinutes: number;
  weakestWindowLabel: string;
  weekdayAvgMinutes: number;
  weekendAvgMinutes: number;
  bestSessionType: string;
  bestSessionTypeCompletion: number;
  topSubject: string;
  lowestSubject: string;
  hourlyPattern: ReturnType<typeof buildHourlyActivity>;
  completionSeries: ReturnType<typeof buildDailySeries>;
  recommendations: RecommendationItem[];
  summaryParagraph: string;
}

/**
 * Generates transparent rule-based productivity insights from session history.
 * Isolated so a future backend AI service can plug in cleanly using the same shape.
 */
export function generateInsightsReport(
  allSessions: StudySession[],
  goals: StudyGoals,
  rangeDays: number
): InsightsReport {
  const keys = new Set(getDateRangeKeys(rangeDays));
  const sessions = allSessions.filter((s) => isStudySession(s) && keys.has(s.date));
  const dailySeries = buildDailySeries(allSessions, rangeDays);
  const hourlyPattern = buildHourlyActivity(sessions);

  const totalMinutes = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);
  const totalSessions = sessions.length;
  const avgSessionMinutes =
    totalSessions > 0 ? Math.round(totalMinutes / totalSessions) : 0;
  const completedCount = sessions.filter((s) => s.status === 'completed').length;
  const completionRate =
    totalSessions > 0 ? Math.round((completedCount / totalSessions) * 100) : 0;

  const focusScores = sessions
    .map((s) => s.estimatedFocusScore)
    .filter((v): v is number => typeof v === 'number');
  const avgFocusEstimate =
    focusScores.length > 0
      ? Math.round(focusScores.reduce((a, b) => a + b, 0) / focusScores.length)
      : 0;

  const avgPresencePct =
    totalSessions > 0
      ? Math.round(
          sessions.reduce((sum, s) => sum + s.radarPresencePct, 0) / totalSessions
        )
      : 0;

  const activeDays = dailySeries.filter((d) => d.minutes > 0).length;
  const goalHitDays = dailySeries.filter((d) => d.minutes >= goals.dailyMinutes).length;

  let peakStart = 9;
  let peakMinutes = -1;
  let peakFocus = 0;
  for (let i = 0; i < hourlyPattern.length - 1; i++) {
    const combinedMin = hourlyPattern[i].minutes + hourlyPattern[i + 1].minutes;
    if (combinedMin > peakMinutes) {
      peakMinutes = combinedMin;
      peakStart = hourlyPattern[i].hourNum;
      const valid = [hourlyPattern[i].avgFocus, hourlyPattern[i + 1].avgFocus].filter(
        (v) => v > 0
      );
      peakFocus =
        valid.length > 0
          ? Math.round(valid.reduce((a, b) => a + b, 0) / valid.length)
          : 0;
    }
  }

  const fmtHour = (h: number) => {
    const period = h >= 12 ? 'PM' : 'AM';
    const d = h % 12 === 0 ? 12 : h % 12;
    return `${d}:00 ${period}`;
  };

  const peakWindowLabel =
    totalSessions > 0 ? `${fmtHour(peakStart)} – ${fmtHour(peakStart + 2)}` : 'No data yet';

  const nonEmptyHours = hourlyPattern.filter((h) => h.minutes > 0 && h.avgFocus > 0);
  const weakestHour =
    nonEmptyHours.length > 0
      ? [...nonEmptyHours].sort((a, b) => a.avgFocus - b.avgFocus)[0]
      : null;
  const weakestWindowLabel = weakestHour
    ? `${fmtHour(weakestHour.hourNum)} – ${fmtHour(weakestHour.hourNum + 1)}`
    : 'Not enough data';

  let weekdaySum = 0;
  let weekdayCount = 0;
  let weekendSum = 0;
  let weekendCount = 0;
  for (const d of dailySeries) {
    const [y, m, day] = d.date.split('-').map(Number);
    const dow = new Date(y, m - 1, day).getDay();
    if (dow === 0 || dow === 6) {
      weekendSum += d.minutes;
      weekendCount++;
    } else {
      weekdaySum += d.minutes;
      weekdayCount++;
    }
  }

  const weekdayAvgMinutes = weekdayCount > 0 ? Math.round(weekdaySum / weekdayCount) : 0;
  const weekendAvgMinutes = weekendCount > 0 ? Math.round(weekendSum / weekendCount) : 0;

  const typeMap = new Map<string, {total: number; completed: number}>();
  for (const s of sessions) {
    const cur = typeMap.get(s.sessionType) ?? {total: 0, completed: 0};
    cur.total++;
    if (s.status === 'completed') cur.completed++;
    typeMap.set(s.sessionType, cur);
  }
  let bestSessionType = 'Pomodoro';
  let bestSessionTypeCompletion = 0;
  for (const [type, stats] of typeMap.entries()) {
    const rate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
    if (rate > bestSessionTypeCompletion || (rate === bestSessionTypeCompletion && stats.total >= 2)) {
      bestSessionType = type;
      bestSessionTypeCompletion = rate;
    }
  }

  const breakdown = buildSubjectBreakdown(sessions);
  const topSubject = breakdown[0]?.name ?? 'N/A';
  const lowestSubject = breakdown[breakdown.length - 1]?.name ?? 'N/A';

  const recommendations: RecommendationItem[] = [
    {
      id: 'peak-window',
      category: 'Schedule',
      title: `Protect your ${peakWindowLabel} block`,
      observation:
        totalSessions > 0
          ? `Over the past ${rangeDays} days, your highest total output (${formatMinutes(Math.max(0, peakMinutes))}) and ${peakFocus || avgFocusEstimate}/100 estimated focus occurred inside this 2-hour window.`
          : 'Start logging sessions to uncover your strongest two-hour study window.',
      action: `Schedule your hardest ${topSubject !== 'N/A' ? topSubject : 'course'} problem sets during this block before checking messages.`,
      impactLabel: 'High priority',
      howGenerated:
        'Rule: Scanned rolling 2-hour hourly buckets (7 AM–10 PM) and picked the pair with the highest combined study minutes.',
    },
    {
      id: 'pacing-type',
      category: 'Pacing',
      title: `${bestSessionType} sessions finish most reliably`,
      observation: `${bestSessionType} blocks reached a ${bestSessionTypeCompletion}% completion rate compared to ${completionRate}% overall.`,
      action: weakestHour
        ? `Switch late sessions near ${fmtHour(weakestHour.hourNum)} to shorter 20–25 minute Pomodoro blocks to reduce early stops.`
        : 'Keep blocks tight and take scheduled 5-minute breaks away from your desk.',
      impactLabel: 'Habit tuning',
      howGenerated:
        'Rule: Grouped study sessions by type (Pomodoro, Deep Work, Review) and compared finished vs. interrupted counts.',
    },
    {
      id: 'consistency-split',
      category: 'Consistency',
      title:
        weekendAvgMinutes < weekdayAvgMinutes * 0.75
          ? 'Close the weekday-to-weekend gap'
          : 'Strong cross-week study rhythm',
      observation: `Weekdays averaged ${formatMinutes(weekdayAvgMinutes)} per day versus ${formatMinutes(weekendAvgMinutes)} on weekends (${activeDays}/${rangeDays} active days).`,
      action:
        weekendAvgMinutes < weekdayAvgMinutes * 0.75
          ? 'Add one short 45-minute weekend review session to maintain momentum without burning out.'
          : 'Keep your light weekend check-ins steady so Monday starts with less catch-up work.',
      impactLabel: 'Consistency',
      howGenerated:
        'Rule: Split the selected date range into Mon–Fri vs. Sat–Sun averages and flagged gaps larger than 25%.',
    },
    {
      id: 'subject-balance',
      category: 'Balance',
      title:
        topSubject !== lowestSubject && topSubject !== 'N/A'
          ? `Check balance between ${topSubject} and ${lowestSubject}`
          : 'Expand subject tagging for better balance',
      observation:
        breakdown.length >= 2
          ? `${topSubject} accounted for ${breakdown[0].percentage}% of study time while ${lowestSubject} received ${breakdown[breakdown.length - 1].percentage}%.`
          : 'Tag sessions across all courses to spot subjects that need earlier exam preparation.',
      action:
        breakdown.length >= 2
          ? `Rotate at least one ${lowestSubject} session into your morning schedule this week.`
          : 'Use consistent subject names when starting timers on BeyondTime.',
      impactLabel: 'Subject mix',
      howGenerated:
        'Rule: Ranked total logged minutes by subject tag and compared the highest-share and lowest-share categories.',
    },
  ];

  const summaryParagraph =
    totalSessions === 0
      ? `No study sessions were recorded in the last ${rangeDays} days. Start a demo timer or add a manual session to generate a rule-based study summary.`
      : `Over the past ${rangeDays} days, you logged ${formatMinutes(totalMinutes)} across ${totalSessions} study sessions (${activeDays} active days, ${avgSessionMinutes}m average), completing ${completionRate}% of planned blocks and meeting your daily goal on ${goalHitDays} day${goalHitDays === 1 ? '' : 's'}. Estimated focus signals averaged ${avgFocusEstimate}/100 (simulated proxy estimate, not a clinical concentration score), peaking between ${peakWindowLabel}.`;

  return {
    rangeDays,
    totalMinutes,
    totalSessions,
    avgSessionMinutes,
    activeDays,
    goalHitDays,
    completionRate,
    avgFocusEstimate,
    avgPresencePct,
    peakWindowLabel,
    peakWindowMinutes: Math.max(0, peakMinutes),
    weakestWindowLabel,
    weekdayAvgMinutes,
    weekendAvgMinutes,
    bestSessionType,
    bestSessionTypeCompletion,
    topSubject,
    lowestSubject,
    hourlyPattern,
    completionSeries: dailySeries,
    recommendations,
    summaryParagraph,
  };
}

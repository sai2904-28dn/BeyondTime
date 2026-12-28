import {DailyChartPoint, formatMinutes} from '../utils/analytics';

interface ConsistencyHeatmapProps {
  days: DailyChartPoint[];
  goalMinutes: number;
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

export function ConsistencyHeatmap({
  days,
  goalMinutes,
  selectedDate,
  onSelectDate,
}: ConsistencyHeatmapProps) {
  const getCellStyle = (minutes: number): string => {
    if (minutes <= 0) {
      return 'bg-[#E3EAF3] dark:bg-white/[0.05] text-[var(--bt-muted)]';
    }
    const ratio = goalMinutes > 0 ? minutes / goalMinutes : minutes / 180;
    if (ratio >= 1) {
      return 'bg-[#56C8F5] text-[#0B1220]';
    }
    if (ratio >= 0.7) {
      return 'bg-[#56C8F5]/70 dark:bg-[#56C8F5]/62 text-[#0B1220] dark:text-[#0B1220]';
    }
    if (ratio >= 0.35) {
      return 'bg-[#8CE4E8]/65 dark:bg-[#56C8F5]/32 text-[#0B1220] dark:text-[#E6F7FE]';
    }
    return 'bg-[#BFEBF8]/75 dark:bg-[#56C8F5]/16 text-[#0B4F6C] dark:text-[#8CE4E8]';
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-7 gap-2">
        {days.map((day) => {
          const isSelected = day.date === selectedDate;
          const dayNum = Number(day.date.split('-')[2]);
          return (
            <button
              key={day.date}
              type="button"
              onClick={() => onSelectDate(day.date)}
              title={`${day.label}: ${formatMinutes(day.minutes)} (${day.sessions} sessions)`}
              className={`aspect-square rounded-xl flex flex-col items-center justify-center transition-all text-[12px] font-mono tabular-nums ${getCellStyle(
                day.minutes
              )} ${
                isSelected
                  ? 'ring-2 ring-offset-2 ring-[#FF9B83] dark:ring-offset-[#17243A]'
                  : 'hover:scale-[1.04]'
              }`}
            >
              <span className="font-semibold leading-none">{dayNum}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--bt-muted)] pt-1">
        <span>Past {days.length} days · Click any day to inspect timeline</span>
        <div className="inline-flex items-center gap-1.5">
          <span>Rest</span>
          <span className="w-3 h-3 rounded-[4px] bg-[#E3EAF3] dark:bg-white/[0.05]" />
          <span className="w-3 h-3 rounded-[4px] bg-[#BFEBF8]/75 dark:bg-[#56C8F5]/16" />
          <span className="w-3 h-3 rounded-[4px] bg-[#8CE4E8]/65 dark:bg-[#56C8F5]/32" />
          <span className="w-3 h-3 rounded-[4px] bg-[#56C8F5]/70 dark:bg-[#56C8F5]/62" />
          <span className="w-3 h-3 rounded-[4px] bg-[#56C8F5]" />
          <span>Goal Met</span>
        </div>
      </div>
    </div>
  );
}

import type { AiUsagePage, AiUsageUnit } from '@/entities/admin-stats';
import { formatDotDate, parseIsoDate } from '@/shared/lib/date';

export type UsageMode = 'daily' | 'monthly';

export const UNIT_OF_MODE: Record<UsageMode, AiUsageUnit> = {
   daily: 'DAILY',
   monthly: 'MONTHLY',
};

// 그래프 막대 하나. 그래프는 기간을 모르고 이 목록만 보고 그린다.
export interface UsageBar {
   key: string;
   count: number;
   axisLabel: string;
   showAxisLabel: boolean; // X축에 날짜를 적을지 (모두 적으면 겹친다)
   showAxisLabelOnMobile: boolean;
   isCurrent: boolean; // 일별: 오늘 / 월별: 아직 집계 중인 이번 달
   tooltipTitle: string;
   tooltipNote: string | null; // 횟수 옆에 붙는 설명 (전일 대비 +12 등)
}

export interface UsageView {
   bars: UsageBar[];
   rangeLabel: string; // 기간 표시
}

function signed(delta: number): string {
   return delta > 0 ? `+${delta}` : String(delta);
}

function pad(value: number): string {
   return String(value).padStart(2, '0');
}

// 서버가 준 기간 'YYYY-MM-DD'를 'YYYY.MM.DD'로. 형식이 낯설면 그대로 둔다.
function dotDate(iso: string): string {
   const date = parseIsoDate(iso);
   return date ? formatDotDate(date) : iso;
}

function getDailyView({ items, periodStart, periodEnd }: AiUsagePage): UsageView {
   const bars = items.map((item, index): UsageBar => {
      const date = parseIsoDate(item.period);
      const show = index % 5 === 0 || index === items.length - 1;
      return {
         key: item.period,
         count: item.count,
         axisLabel: date ? `${pad(date.month)}.${pad(date.day)}` : item.period,
         showAxisLabel: show,
         showAxisLabelOnMobile: show,
         isCurrent: item.current,
         tooltipTitle: dotDate(item.period),
         tooltipNote: item.change === null ? null : `전일 대비 ${signed(item.change)}`,
      };
   });
   return { bars, rangeLabel: `${dotDate(periodStart)} ~ ${dotDate(periodEnd)}` };
}

function getMonthlyView({ items, periodStart, periodEnd, baseDate }: AiUsagePage): UsageView {
   const baseDay = parseIsoDate(baseDate)?.day; // 이번 달 막대의 "12일 기준"
   const bars = items.map((item, index): UsageBar => {
      const [year, month] = item.period.split('-').map(Number);
      const label = `${year}.${pad(month)}`;
      let note: string | null = null;
      if (item.current) note = baseDay ? `· ${baseDay}일 기준` : null;
      else if (item.change !== null) note = `전월 대비 ${signed(item.change)}`;
      return {
         key: item.period,
         count: item.count,
         axisLabel: `${String(year).slice(2)}.${pad(month)}`,
         showAxisLabel: true,
         showAxisLabelOnMobile: (items.length - 1 - index) % 2 === 0,
         isCurrent: item.current,
         tooltipTitle: item.current ? `${label} · 진행 중` : label,
         tooltipNote: note,
      };
   });
   return {
      bars,
      rangeLabel: `${periodStart.replace('-', '.')} ~ ${periodEnd.replace('-', '.')}`,
   };
}

export function getUsageView(usage: AiUsagePage): UsageView {
   return usage.unit === 'DAILY' ? getDailyView(usage) : getMonthlyView(usage);
}

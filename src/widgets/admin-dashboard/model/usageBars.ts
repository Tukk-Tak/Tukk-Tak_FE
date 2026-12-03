import { getDailyUsage, getMonthlyUsage } from '@/entities/admin-stats';
import { addDays, addMonths, formatDotDate, type YmdDate } from '@/shared/lib/date';

export type UsageMode = 'daily' | 'monthly';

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

// 일별은 최근 30일, 월별은 12개월을 한 화면에 보여 준다. 화살표는 그 크기만큼 옮긴다.
// TODO: 일별을 "한 달(1일~말일)" 기준으로 바꾸게 되면 getDailyEnd / DAILY_WINDOW(가변) / 오늘 이후 칸 처리만 손본다.
export const DAILY_WINDOW = 30;
export const MONTHLY_WINDOW = 12;
// 이번 달 막대의 설명 끝에 붙는 "12일 기준"은 오늘 날짜의 일(日)이다.

function signed(delta: number): string {
   return delta > 0 ? `+${delta}` : String(delta);
}

function pad(value: number): string {
   return String(value).padStart(2, '0');
}

function getDailyView(today: YmdDate, offset: number, mock?: string): UsageView {
   const end = addDays(today, -DAILY_WINDOW * offset);
   const start = addDays(end, -(DAILY_WINDOW - 1));
   const data = getDailyUsage(end, DAILY_WINDOW, mock);
   const todayIso = `${today.year}-${pad(today.month)}-${pad(today.day)}`;

   const bars = data.map((item, index): UsageBar => {
      const [year, month, day] = item.date.split('-').map(Number);
      const previous = data[index - 1];
      const isLast = index === data.length - 1;
      const show = index % 5 === 0 || isLast;
      return {
         key: item.date,
         count: item.count,
         axisLabel: `${pad(month)}.${pad(day)}`,
         showAxisLabel: show,
         showAxisLabelOnMobile: show,
         isCurrent: item.date === todayIso,
         tooltipTitle: formatDotDate({ year, month, day }),
         tooltipNote: previous ? `전일 대비 ${signed(item.count - previous.count)}` : null,
      };
   });
   return { bars, rangeLabel: `${formatDotDate(start)} ~ ${formatDotDate(end)}` };
}

function getMonthlyView(today: YmdDate, offset: number, mock?: string): UsageView {
   const end = addMonths({ ...today, day: 1 }, -MONTHLY_WINDOW * offset);
   const data = getMonthlyUsage(end, MONTHLY_WINDOW, today, mock);
   const thisMonth = `${today.year}-${pad(today.month)}`;

   const bars = data.map((item, index): UsageBar => {
      const [year, month] = item.month.split('-').map(Number);
      const previous = data[index - 1];
      const isCurrent = item.month === thisMonth;
      const label = `${year}.${pad(month)}`;
      let note: string | null = null;
      if (isCurrent) note = `· ${today.day}일 기준`;
      else if (previous) note = `전월 대비 ${signed(item.count - previous.count)}`;
      return {
         key: item.month,
         count: item.count,
         axisLabel: `${String(year).slice(2)}.${pad(month)}`,
         showAxisLabel: true,
         showAxisLabelOnMobile: (data.length - 1 - index) % 2 === 0,
         isCurrent,
         tooltipTitle: isCurrent ? `${label} · 진행 중` : label,
         tooltipNote: note,
      };
   });
   const first = data[0].month.replace('-', '.');
   const last = data[data.length - 1].month.replace('-', '.');
   return { bars, rangeLabel: `${first} ~ ${last}` };
}

export function getUsageView(
   mode: UsageMode,
   today: YmdDate,
   offset: number,
   mock?: string,
): UsageView {
   return mode === 'daily'
      ? getDailyView(today, offset, mock)
      : getMonthlyView(today, offset, mock);
}

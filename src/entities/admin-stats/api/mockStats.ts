import { addDays, addMonths, getDaysInMonth, toIsoDate, type YmdDate } from '@/shared/lib/date';
import type { AdminSummary, DailyUsage, MonthlyUsage } from '../types';

// TODO: 관리자 통계 API가 정해지면 apiFetch 호출로 바꾼다. 지금은 UI 확인용 mock이다.
// mock 규칙: ?mock=empty 는 AI 사용 기록이 하나도 없는 상태이다.
export async function getAdminSummary(today: YmdDate): Promise<AdminSummary> {
   return {
      asOf: toIsoDate(today),
      totalMembers: 128,
      newMembersThisMonth: 24,
      totalDrafts: 142,
      newDraftsThisMonth: 31,
      totalSites: 86,
      newSitesThisMonth: 17,
   };
}

// 같은 입력이면 늘 같은 0~1 값을 돌려준다. (mock 숫자가 새로고침마다 바뀌지 않게)
function seededRandom(seed: number): number {
   let t = (seed + 0x6d2b79f5) | 0;
   t = Math.imul(t ^ (t >>> 15), t | 1);
   t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
   return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

// endDate 를 마지막 날로 해서 days 일 동안의 기록을 오래된 날부터 돌려준다.
export function getDailyUsage(endDate: YmdDate, days: number, mock?: string): DailyUsage[] {
   return Array.from({ length: days }, (_, index) => {
      const date = addDays(endDate, index - (days - 1));
      const seed = date.year * 10000 + date.month * 100 + date.day;
      const count = mock === 'empty' ? 0 : 12 + Math.floor(seededRandom(seed) * 35);
      return { date: toIsoDate(date), count };
   });
}

// endMonth 가 속한 달을 마지막으로 해서 months 개월의 기록을 오래된 달부터 돌려준다.
export function getMonthlyUsage(
   endMonth: YmdDate,
   months: number,
   today: YmdDate,
   mock?: string,
): MonthlyUsage[] {
   return Array.from({ length: months }, (_, index) => {
      const { year, month } = addMonths({ ...endMonth, day: 1 }, index - (months - 1));
      let count = 0;
      if (mock !== 'empty') {
         const monthIndex = year * 12 + month - 1;
         const sinceStart = monthIndex - (2025 * 12 + 10); // 2025.11 을 0으로 보는 증가 추세
         const full = Math.max(
            0,
            270 + sinceStart * 70 + Math.floor(seededRandom(monthIndex) * 40),
         );
         const isThisMonth = year === today.year && month === today.month;
         count = isThisMonth ? Math.round((full * today.day) / getDaysInMonth(year, month)) : full;
      }
      return { month: `${year}-${String(month).padStart(2, '0')}`, count };
   });
}

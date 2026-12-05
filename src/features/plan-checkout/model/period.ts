import { getTodayKst, toIsoDate } from '@/shared/lib/date';

export const MIN_MONTHS = 1;
export const MAX_MONTHS = 24;

export function isValidMonths(months: number): boolean {
   return Number.isInteger(months) && months >= MIN_MONTHS && months <= MAX_MONTHS;
}

// 새 이용권이 오늘보다 뒤에 시작하는지 (남은 이용권이 있으면 서버가 그 뒤를 시작일로 준다.)
export function startsAfterToday(startDate: string): boolean {
   return startDate > toIsoDate(getTodayKst());
}

// 범위를 벗어난 값을 1~24로 맞춘다. 숫자가 아니면 최소값이다.
export function clampMonths(months: number): number {
   if (!Number.isFinite(months)) return MIN_MONTHS;
   return Math.min(MAX_MONTHS, Math.max(MIN_MONTHS, Math.trunc(months)));
}

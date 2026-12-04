export const MIN_MONTHS = 1;
export const MAX_MONTHS = 24;

export function isValidMonths(months: number): boolean {
   return Number.isInteger(months) && months >= MIN_MONTHS && months <= MAX_MONTHS;
}

// 범위를 벗어난 값을 1~24로 맞춘다. 숫자가 아니면 최소값이다.
export function clampMonths(months: number): number {
   if (!Number.isFinite(months)) return MIN_MONTHS;
   return Math.min(MAX_MONTHS, Math.max(MIN_MONTHS, Math.trunc(months)));
}

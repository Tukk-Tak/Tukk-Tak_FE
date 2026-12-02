import { formatDotDate, parseIsoDate } from '@/shared/lib/date';

// '2026-09-20' → '2026.09.20'. 형식이 다르면 받은 값을 그대로 보여 준다.
export function formatJoinedAt(value: string): string {
   const date = parseIsoDate(value);
   return date ? formatDotDate(date) : value;
}

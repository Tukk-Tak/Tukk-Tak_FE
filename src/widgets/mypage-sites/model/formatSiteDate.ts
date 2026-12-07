import { formatDotDate, parseIsoDate } from '@/shared/lib/date';

// 1분이 안 됐으면 "방금 전", 그 밖에는 날짜(2026.10.12)로 보여 준다. 읽을 수 없는 값이면 빈 문자열이다.
export function formatSiteDate(iso: string, now: number = Date.now()): string {
   const time = Date.parse(iso);
   if (Number.isNaN(time)) return '';
   // 서버와 시계가 조금 어긋나 미래로 보여도 "방금 전"으로 본다.
   if (now - time < 60_000) return '방금 전';

   const date = parseIsoDate(iso.slice(0, 10));
   return date ? formatDotDate(date) : '';
}

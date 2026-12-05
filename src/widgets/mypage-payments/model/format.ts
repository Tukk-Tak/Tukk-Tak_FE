import { formatDotDate, parseIsoDate } from '@/shared/lib/date';

export function formatDate(value: string | null): string {
   const date = value ? parseIsoDate(value) : null;
   return date ? formatDotDate(date) : '-';
}

// "2026.10.01 ~ 10.31". 해가 다르면 끝 날짜에도 연도를 적는다.
export function formatShortRange(startDate: string | null, endDate: string | null): string {
   const start = startDate ? parseIsoDate(startDate) : null;
   const end = endDate ? parseIsoDate(endDate) : null;
   if (!start || !end) return '-';
   const endText = formatDotDate(end);
   return `${formatDotDate(start)} ~ ${start.year === end.year ? endText.slice(5) : endText}`;
}

// 서버의 시각(한국 시간, 'YYYY-MM-DDTHH:mm:ss')을 "2026.10.01 14:20"으로 바꾼다.
// 브라우저의 시간대에 따라 달라지지 않게 글자 그대로 자른다.
export function formatPaidAt(value: string | null): string {
   const match = value ? /^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})/.exec(value) : null;
   return match ? `${match[1]}.${match[2]}.${match[3]} ${match[4]}` : '-';
}

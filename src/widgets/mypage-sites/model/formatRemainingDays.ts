// 자동 삭제까지 남은 일수를 안내 문구로 바꾼다. 삭제 예정이 없으면(배포한 사이트 등) null이다.
export function formatRemainingDays(days: number | null): string | null {
   if (days === null) return null;
   return days <= 0 ? '오늘 삭제돼요.' : `${days}일 후 삭제돼요.`;
}

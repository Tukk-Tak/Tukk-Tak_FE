// 링크명(공개 주소의 마지막 부분) 규칙. 서버의 DEPLOYMENT-INVALID-SLUG 조건과 같다.
export const SLUG_MAX = 20;

export const SLUG_HINT =
   '영문 소문자·숫자·하이픈(-), 3~20자. 하이픈으로 시작하거나 끝날 수 없어요.';

const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{1,18}[a-z0-9]$/;

export function isValidSlug(slug: string): boolean {
   return SLUG_PATTERN.test(slug);
}

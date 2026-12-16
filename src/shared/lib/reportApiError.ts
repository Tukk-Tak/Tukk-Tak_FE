import * as Sentry from '@sentry/nextjs';
import type { ApiError } from './apiClient';

// 같은 오류를 이 시간(1분) 안에는 한 번만 보고한다. (서버가 죽어 있을 때 알림 연결이 다시 붙으려 시도하면 같은 오류가 계속 쌓인다.)
const REPORT_INTERVAL_MS = 60_000;
// 서버가 "그런 주소가 없다"고 답할 때 쓰는 코드
const ROUTE_NOT_FOUND_CODE = 'COMMON-NOT-FOUND';
const lastReportedAt = new Map<string, number>();
// 배포한 가게 사이트 하나를 조회하는 주소 /deployments/public/{slug}. (목록 조회는 ?page=가 붙어 여기에 해당하지 않는다.)
const PUBLIC_SITE_PATH = /^\/deployments\/public\/[^/?]+$/;

// 서버 쪽 문제를 알려 주는 오류인지.
// - 서버 오류(5xx)
// - 연결 실패(NETWORK_ERROR)·시간 초과(TIMEOUT): 사용자 인터넷 문제일 수도 있지만, 서버 CORS 설정 오류도 이렇게 보여서 확인할 가치가 있다.
// - 예상하지 못한 응답(UNKNOWN: 우리 응답 모양이 아닌 HTML 등)과 서버 주소 미설정(API_URL_MISSING)
// - 없는 주소를 부른 404(COMMON-NOT-FOUND): 서버가 주소를 옮겼는데 프런트가 모르는 경우다. (없는 글은 POST_NOT_FOUND라 여기에 해당하지 않는다. 없는 가게 사이트는 같은 코드라 reportApiError가 주소를 보고 뺀다.)
// 400 검증, 401 로그인 만료, 409, 429처럼 정상적인 사용 중에 나오는 응답은 보고하지 않는다.
// 처리되지 못한 오류를 거르는 Sentry 설정(beforeSend)도 같은 기준을 쓰도록 내보낸다. (두 곳의 규칙이 어긋나면 보고하려던 오류가 중간에 사라진다.)
export function shouldReportApiError(error: ApiError): boolean {
   if (error.status !== undefined && error.status >= 500) return true;
   if (error.status === 404 && error.code === ROUTE_NOT_FOUND_CODE) return true;
   return ['NETWORK_ERROR', 'TIMEOUT', 'UNKNOWN', 'API_URL_MISSING'].includes(error.code);
}

// 주소에서 쿼리를 떼고, 숫자 번호는 :id로 바꿔 같은 종류의 요청끼리 한 오류로 묶이게 한다. (검색어 등 입력값이 보고에 섞이지 않게)
function toRoute(path: string): string {
   return path.split('?')[0].replace(/\/\d+(?=\/|$)/g, '/:id');
}

// API 요청이 실패했을 때 서버·연결 문제만 골라 Sentry에 보고한다. 요청 본문과 응답 본문은 보내지 않는다.
// 연결 실패·시간 초과·주소 불일치(404)는 경고 수준으로 보낸다.
export function reportApiError(error: ApiError, request: { method: string; path: string }) {
   if (!shouldReportApiError(error)) return;
   // 오타나 공개가 끝난 가게 주소로 들어오는 것은 정상적인 사용이다.
   if (
      error.status === 404 &&
      error.code === ROUTE_NOT_FOUND_CODE &&
      PUBLIC_SITE_PATH.test(request.path)
   )
      return;

   const route = toRoute(request.path);
   const status = error.status === undefined ? 'none' : String(error.status);
   const fingerprint = ['api-error', request.method, route, error.code, status];

   const key = fingerprint.join('|');
   const now = Date.now();
   const last = lastReportedAt.get(key);
   if (last !== undefined && now - last < REPORT_INTERVAL_MS) return;
   lastReportedAt.set(key, now);

   // 연결 문제와 주소 불일치는 사용자 환경이나 배포 순서 때문일 수 있어 경고로 보낸다.
   const isWarning =
      error.code === 'NETWORK_ERROR' ||
      error.code === 'TIMEOUT' ||
      error.code === ROUTE_NOT_FOUND_CODE;
   Sentry.captureException(error, {
      level: isWarning ? 'warning' : 'error',
      tags: {
         'api.code': error.code,
         'api.status': status,
         'api.method': request.method,
         'api.route': route,
      },
      fingerprint,
   });
}

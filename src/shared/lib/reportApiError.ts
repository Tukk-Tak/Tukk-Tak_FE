import * as Sentry from '@sentry/nextjs';
import type { ApiError } from './apiClient';

// 같은 오류를 이 시간(1분) 안에는 한 번만 보고한다. (서버가 죽어 있을 때 알림 연결이 다시 붙으려 시도하면 같은 오류가 계속 쌓인다.)
const REPORT_INTERVAL_MS = 60_000;
const lastReportedAt = new Map<string, number>();

// 서버 쪽 문제를 알려 주는 오류인지.
// - 서버 오류(5xx)
// - 연결 실패(NETWORK_ERROR)·시간 초과(TIMEOUT): 사용자 인터넷 문제일 수도 있지만, 서버 CORS 설정 오류도 이렇게 보여서 확인할 가치가 있다.
// - 예상하지 못한 응답(UNKNOWN: 우리 응답 모양이 아닌 HTML 등)과 서버 주소 미설정(API_URL_MISSING)
// 400 검증, 401 로그인 만료, 409, 429처럼 정상적인 사용 중에 나오는 응답은 보고하지 않는다.
// 처리되지 못한 오류를 거르는 Sentry 설정(beforeSend)도 같은 기준을 쓰도록 내보낸다. (두 곳의 규칙이 어긋나면 보고하려던 오류가 중간에 사라진다.)
export function shouldReportApiError(error: ApiError): boolean {
   if (error.status !== undefined && error.status >= 500) return true;
   return ['NETWORK_ERROR', 'TIMEOUT', 'UNKNOWN', 'API_URL_MISSING'].includes(error.code);
}

// 주소에서 쿼리를 떼고, 숫자 번호는 :id로 바꿔 같은 종류의 요청끼리 한 오류로 묶이게 한다. (검색어 등 입력값이 보고에 섞이지 않게)
function toRoute(path: string): string {
   return path.split('?')[0].replace(/\/\d+(?=\/|$)/g, '/:id');
}

// API 요청이 실패했을 때 서버·연결 문제만 골라 Sentry에 보고한다. 요청 본문과 응답 본문은 보내지 않는다.
// 연결 실패와 시간 초과는 사용자 환경 때문일 수 있어서 경고 수준으로 보낸다.
export function reportApiError(error: ApiError, request: { method: string; path: string }) {
   if (!shouldReportApiError(error)) return;

   const route = toRoute(request.path);
   const status = error.status === undefined ? 'none' : String(error.status);
   const fingerprint = ['api-error', request.method, route, error.code, status];

   const key = fingerprint.join('|');
   const now = Date.now();
   const last = lastReportedAt.get(key);
   if (last !== undefined && now - last < REPORT_INTERVAL_MS) return;
   lastReportedAt.set(key, now);

   const isConnection = error.code === 'NETWORK_ERROR' || error.code === 'TIMEOUT';
   Sentry.captureException(error, {
      level: isConnection ? 'warning' : 'error',
      tags: {
         'api.code': error.code,
         'api.status': status,
         'api.method': request.method,
         'api.route': route,
      },
      fingerprint,
   });
}

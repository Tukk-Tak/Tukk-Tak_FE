import type { ErrorEvent, EventHint } from '@sentry/nextjs';
import { ApiError } from '@/shared/lib/apiClient';
import { shouldReportApiError } from '@/shared/lib/reportApiError';

// 오류 보고(Sentry) 공통 설정. 브라우저(instrumentation-client)와 서버(sentry.server.config)가 함께 쓴다.
// DSN은 공개되어도 되는 값이라 NEXT_PUBLIC_ 변수로 빌드할 때 넣는다. 배포 환경에서만, DSN이 있을 때만 켠다.
// (개발 중이거나 DSN이 없는 빌드에서는 아무것도 보내지 않는다.)
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

// 정상적인 사용 중에 나오는 서버 응답(400 검증, 401 만료, 409, 429 등)은 오류가 아니므로 보고하지 않는다.
// (화면이 문구로 보여 주는 오류가 처리되지 않은 오류로 새어 나왔을 때를 대비한 안전장치이다.)
// 보고할 오류의 기준은 reportApiError와 같은 함수를 쓴다. 따로 정하면 보고하려던 오류(우리 응답 모양이 아닌 4xx, 토큰 없는 재발급 응답 등)가 여기서 사라진다.
function dropExpectedApiErrors(event: ErrorEvent, hint: EventHint): ErrorEvent | null {
   const original = hint.originalException;
   if (original instanceof ApiError && !shouldReportApiError(original)) return null;
   return event;
}

export const sentryOptions = {
   dsn,
   enabled: process.env.NODE_ENV === 'production' && Boolean(dsn),

   // 성능 측정은 쓰지 않는다. 필요해지면 next.config.ts의 bundleSizeOptimizations에서 excludeTracing을 먼저 지우고,
   // 그다음 이 샘플링 비율을 낮게 켠다. (excludeTracing이 있으면 성능 측정 코드가 빌드에서 빠져서 비율만 올려도 켜지지 않는다.)
   tracesSampleRate: 0,
   // 백엔드로 가는 요청에 sentry-trace·baggage 헤더를 붙이지 않는다. (백엔드 CORS가 허용하지 않으면 요청이 막힌다.)
   tracePropagationTargets: [] as string[],

   // 개인정보와 입력값이 보고에 섞이지 않게 사용자 정보, 쿠키, 요청·응답 헤더(토큰 포함), 본문, 주소의 쿼리를 모두 보내지 않는다.
   dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
   },

   beforeSend: dropExpectedApiErrors,
};

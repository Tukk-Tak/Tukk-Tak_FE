import * as Sentry from '@sentry/nextjs';

// Next가 서버를 시작할 때 부른다. 서버 쪽 Sentry를 켠다. (엣지 런타임은 쓰지 않는다.)
export async function register() {
   if (process.env.NEXT_RUNTIME === 'nodejs') {
      await import('./sentry.server.config');
   }
}

// 서버 렌더링 중 처리되지 못한 오류를 Sentry에 보고한다.
export const onRequestError = Sentry.captureRequestError;

import { withSentryConfig } from '@sentry/nextjs/config';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
   output: 'standalone',
};

// 배포 빌드에서 소스맵을 Sentry에 올려, 오류의 위치가 압축된 코드가 아니라 원래 파일·줄 번호로 보이게 한다.
// - 인증 토큰(SENTRY_AUTH_TOKEN)은 배포 빌드에서만 주어진다. 없으면(로컬 빌드 등) 업로드만 건너뛰고 빌드는 그대로 된다.
// - 업로드에 실패해도(Sentry 장애 등) 배포가 멈추지 않게 경고만 남긴다.
// - 올린 뒤 브라우저용 소스맵은 빌드 결과에서 지워서, 소스가 외부에 공개되지 않게 한다. (기본 동작)
// - 릴리스 이름(SENTRY_RELEASE)은 배포 빌드가 커밋 해시를 넘겨 주며, 어느 배포에서 난 오류인지 구분하는 데 쓴다.
export default withSentryConfig(nextConfig, {
   org: 'tukk-tak',
   project: 'tukk-tak_fe',
   authToken: process.env.SENTRY_AUTH_TOKEN,
   release: { name: process.env.SENTRY_RELEASE },
   silent: !process.env.CI,
   telemetry: false,
   // 쓰지 않는 기능의 코드를 빌드에서 빼서, 모든 화면이 처음에 받는 코드를 줄인다.
   // - 디버그 문구: 배포에서는 debug 옵션을 쓰지 않는다.
   // - 성능 측정: tracesSampleRate가 0이라 쓰지 않는다. 성능 측정을 켜려면 이 줄부터 지워야 한다.
   // (화면 녹화(replay)는 넣지 않아서 따로 뺄 것이 없다.)
   bundleSizeOptimizations: {
      excludeDebugStatements: true,
      excludeTracing: true,
   },
   errorHandler: (error) => {
      console.warn('[sentry] 소스맵 업로드에 실패했어요. 빌드는 계속해요.', error.message);
   },
});

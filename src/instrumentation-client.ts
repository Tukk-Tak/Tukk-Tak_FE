import * as Sentry from '@sentry/nextjs';
import { sentryOptions } from '@/shared/config/sentry';

// 브라우저에서 나는 오류를 Sentry에 보고한다. 설정은 shared/config/sentry에 있다.
Sentry.init(sentryOptions);

// 화면 이동 시작을 Sentry가 알 수 있게 Next에 연결한다. (오류가 어느 화면 이동 뒤에 났는지 알려 준다.)
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;

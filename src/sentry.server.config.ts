import * as Sentry from '@sentry/nextjs';
import { sentryOptions } from '@/shared/config/sentry';

// 서버(서버 렌더링)에서 나는 오류를 Sentry에 보고한다. 설정은 브라우저와 같다.
Sentry.init(sentryOptions);

'use client';

import { MySitesView } from '@/widgets/mypage-sites';
import { SiteThumbnail } from '@/widgets/site-renderer';

// 목록 위젯과 썸네일 위젯을 연결한다. (위젯끼리는 서로 가져올 수 없다.)
export function MySitesScreen() {
   return <MySitesView renderThumbnail={(content) => <SiteThumbnail content={content} />} />;
}

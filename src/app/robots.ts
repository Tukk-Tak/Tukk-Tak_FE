import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/shared/config/siteUrl';

// 검색엔진이 들어가면 안 되는 경로. 로그인이 필요하거나 개인 정보·결제가 있는 화면이다.
// (/s/{slug}의 배포 사이트와 메인·커뮤니티 목록·글 상세·요금제는 막지 않는다. 글쓰기만 회원 전용이라 따로 막는다.)
const PRIVATE_PATHS = [
   '/editor',
   '/mypage',
   '/admin',
   '/create',
   '/community/write',
   '/payments',
   '/login',
   '/signup',
   '/find-password',
];

export default function robots(): MetadataRoute.Robots {
   return {
      rules: { userAgent: '*', allow: '/', disallow: PRIVATE_PATHS },
      // 공개 주소를 모르면(배포 설정 누락) 틀린 주소를 알리지 않는다.
      sitemap: SITE_URL ? `${SITE_URL}/sitemap.xml` : undefined,
   };
}

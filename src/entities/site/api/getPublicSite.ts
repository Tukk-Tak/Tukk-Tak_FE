import { ApiError, apiFetch } from '@/shared/lib/apiClient';
import { normalizeSiteContent, type SiteContentRaw } from '../model/normalizeSiteContent';
import type { SiteContent } from '../types';

// 배포한 사이트 조회. 방문자가 보는 것이라 로그인 토큰 없이 부른다. 없는 주소나 공개가 끝난 사이트는 null이다.
// TODO: 백엔드에 요청한 형식을 가정한 것이다. 명세를 받으면 주소와 응답 모양을 맞춘다.
//  - GET /deployments/public/{slug} → { theme, rows } (사이트 조회와 같은 형식), 없으면 404
export async function getPublicSite(slug: string): Promise<SiteContent | null> {
   let data: SiteContentRaw | null;
   try {
      data = await apiFetch<SiteContentRaw | null>(
         `/deployments/public/${encodeURIComponent(slug)}`,
         { auth: false, cache: 'no-store' }, // 수정사항을 반영하면 바로 바뀌어야 한다.
      );
   } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null;
      throw error;
   }
   // 내용이 없는 응답을 빈 화면으로 보여 주지 않는다.
   if (!Array.isArray(data?.rows)) {
      throw new ApiError('UNKNOWN', '요청 처리 중 오류가 발생했어요');
   }
   return normalizeSiteContent(data);
}

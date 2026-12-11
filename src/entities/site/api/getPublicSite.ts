import { ApiError, apiFetch } from '@/shared/lib/apiClient';
import { normalizeSiteContent, type SiteContentRaw } from '../model/normalizeSiteContent';
import type { SiteContent } from '../types';

// 배포한 사이트 조회 GET /deployments/public/{slug}. 방문자가 보는 것이라 로그인 토큰 없이 부른다.
// 응답 data는 { slug, theme, rows, publishedAt }이다.
// 없는 주소, 형식이 틀린 주소, 배포가 취소된(공개 기간이 끝난) 사이트, 탈퇴한 회원의 사이트는 모두 404라서 null이다.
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

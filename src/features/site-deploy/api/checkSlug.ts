import { ApiError, apiFetch } from '@/shared/lib/apiClient';

// 링크명 중복 확인 GET /deployments/slug-check. 쓸 수 있으면 true이다.
// siteId를 함께 보내면 그 사이트가 이미 쓰는 링크명은 사용 가능으로 본다. (전에 배포했다가 내려간 사이트)
export async function checkSlug(slug: string, siteId: number): Promise<boolean> {
   const query = new URLSearchParams({ slug, siteId: String(siteId) });
   const data = await apiFetch<{ available?: boolean }>(`/deployments/slug-check?${query}`);
   if (typeof data?.available !== 'boolean') {
      throw new ApiError('UNKNOWN', '요청 처리 중 오류가 발생했어요');
   }
   return data.available;
}

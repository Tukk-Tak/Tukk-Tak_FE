import { ApiError, apiFetch } from '@/shared/lib/apiClient';

export interface DeployResult {
   slug: string;
   url: string; // 공개 주소 전체
}

// 배포 POST /deployments. 서버에 마지막으로 저장한 내용이 공개된다. 응답이 오면 배포가 끝난 것이다.
export async function deploySite(siteId: number, slug: string): Promise<DeployResult> {
   const data = await apiFetch<Partial<DeployResult>>('/deployments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ siteId, slug }),
   });
   if (typeof data?.url !== 'string' || !data.url) {
      throw new ApiError('UNKNOWN', '요청 처리 중 오류가 발생했어요');
   }
   return { slug: data.slug ?? slug, url: data.url };
}

import { ApiError, apiFetch } from '@/shared/lib/apiClient';
import type { AdminDeploymentPage, AdminDeploymentQuery } from '../types';

export const text = (value: unknown): string => (typeof value === 'string' ? value : '');

// 두 목록은 조회 조건과 응답 모양이 같고 항목의 필드만 다르다.
// page는 화면 기준(1부터)으로 받아 서버 기준(0부터)으로 바꿔 보낸다.
export async function fetchDeploymentPage<Item>(
   path: string,
   { page, size, keyword }: AdminDeploymentQuery,
   toItem: (id: number, raw: Record<string, unknown>) => Item,
   failed: string,
): Promise<AdminDeploymentPage<Item>> {
   const query = new URLSearchParams({ page: String(page - 1), size: String(size) });
   if (keyword) query.set('keyword', keyword);
   const data = await apiFetch<Record<string, unknown> | null>(`${path}?${query}`);

   const { content, totalElements, totalPages } = data ?? {};
   if (
      !Array.isArray(content) ||
      typeof totalElements !== 'number' ||
      typeof totalPages !== 'number'
   ) {
      throw new ApiError('UNKNOWN', failed);
   }
   const items = content.map((value: unknown) => {
      const raw = (typeof value === 'object' && value !== null ? value : {}) as Record<
         string,
         unknown
      >;
      if (typeof raw.deploymentId !== 'number') throw new ApiError('UNKNOWN', failed);
      return toItem(raw.deploymentId, raw);
   });
   return { items, totalCount: totalElements, totalPages };
}

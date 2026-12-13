import { ApiError, apiFetch } from '@/shared/lib/apiClient';
import type { AdminSummary } from '../types';

const FAILED = '서비스 이용 통계를 불러오지 못했어요. 잠시 후 다시 시도해주세요';

const NUMBER_KEYS = [
   'totalMembers',
   'newMembersThisMonth',
   'totalSites',
   'newSitesThisMonth',
   'publishedSites',
   'newPublishedSitesThisMonth',
] as const;

// 관리자 대시보드 요약 조회 GET /admin/dashboard/summary
export async function getAdminSummary(): Promise<AdminSummary> {
   const data = await apiFetch<Record<string, unknown> | null>('/admin/dashboard/summary');
   if (!data || typeof data.baseDate !== 'string') throw new ApiError('UNKNOWN', FAILED);

   const summary = { baseDate: data.baseDate } as AdminSummary;
   for (const key of NUMBER_KEYS) {
      const value = data[key];
      if (typeof value !== 'number') throw new ApiError('UNKNOWN', FAILED);
      summary[key] = value;
   }
   return summary;
}

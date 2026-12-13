import { ApiError, apiFetch } from '@/shared/lib/apiClient';
import type { AdminPaymentSummary } from '../types';

const FAILED = '매출을 불러오지 못했어요. 잠시 후 다시 시도해주세요';

// 결제 요약 조회 GET /admin/payments/summary
export async function getAdminPaymentSummary(): Promise<AdminPaymentSummary> {
   const data = await apiFetch<Record<string, unknown> | null>('/admin/payments/summary');
   if (
      !data ||
      typeof data.totalRevenue !== 'number' ||
      typeof data.monthlyRevenue !== 'number' ||
      typeof data.baseMonth !== 'string'
   ) {
      throw new ApiError('UNKNOWN', FAILED);
   }
   return {
      totalRevenue: data.totalRevenue,
      monthRevenue: data.monthlyRevenue,
      month: data.baseMonth,
   };
}

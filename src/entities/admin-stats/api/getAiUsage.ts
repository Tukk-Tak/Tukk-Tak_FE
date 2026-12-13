import { ApiError, apiFetch } from '@/shared/lib/apiClient';
import type { AiUsageItem, AiUsagePage, AiUsageUnit } from '../types';

const FAILED = 'AI 사용 횟수를 불러오지 못했어요. 잠시 후 다시 시도해주세요';

function toItem(value: unknown): AiUsageItem {
   const item = (typeof value === 'object' && value !== null ? value : {}) as Record<
      string,
      unknown
   >;
   if (typeof item.period !== 'string' || typeof item.count !== 'number') {
      throw new ApiError('UNKNOWN', FAILED);
   }
   return {
      period: item.period,
      count: item.count,
      change: typeof item.change === 'number' ? item.change : null,
      current: item.current === true,
   };
}

// AI 사용 횟수 조회 GET /admin/dashboard/ai-usage?unit=DAILY|MONTHLY&page=0
// page 0이 가장 최근 구간이고, 클수록 과거이다. (0~1000)
export async function getAiUsage(unit: AiUsageUnit, page: number): Promise<AiUsagePage> {
   const query = new URLSearchParams({ unit, page: String(page) });
   const data = await apiFetch<Record<string, unknown> | null>(
      `/admin/dashboard/ai-usage?${query}`,
   );

   if (
      !data ||
      !Array.isArray(data.items) ||
      typeof data.periodStart !== 'string' ||
      typeof data.periodEnd !== 'string' ||
      typeof data.baseDate !== 'string'
   ) {
      throw new ApiError('UNKNOWN', FAILED);
   }
   return {
      unit,
      periodStart: data.periodStart,
      periodEnd: data.periodEnd,
      baseDate: data.baseDate,
      hasPrevious: data.hasPrevious === true,
      hasNext: data.hasNext === true,
      empty: data.empty === true,
      items: data.items.map(toItem),
   };
}

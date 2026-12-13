import { ApiError, apiFetch } from '@/shared/lib/apiClient';
import type { PaymentPage, PaymentRecord } from '../types';

const FAILED = '결제 내역을 불러오지 못했어요. 잠시 후 다시 시도해주세요';

interface PaymentsData {
   content?: unknown;
   totalElements?: unknown;
   totalPages?: unknown;
}

const text = (value: unknown): string | null =>
   typeof value === 'string' && value !== '' ? value : null;

function toRecord(value: unknown): PaymentRecord {
   const item = (typeof value === 'object' && value !== null ? value : {}) as Record<
      string,
      unknown
   >;
   const { planName, months, amount } = item;
   const orderId = text(item.orderId);
   // 결제 기록은 빠뜨리거나 틀리게 보여 주면 안 되므로, 읽을 수 없는 줄이 있으면 목록 전체를 오류로 알린다.
   if (
      !orderId ||
      (planName !== 'BASIC' && planName !== 'PREMIUM') ||
      typeof months !== 'number' ||
      typeof amount !== 'number'
   ) {
      throw new ApiError('UNKNOWN', FAILED);
   }
   return {
      orderId,
      planName,
      months,
      amount,
      method: text(item.method) ?? '',
      status: text(item.status) ?? '',
      startDate: text(item.startDate),
      endDate: text(item.endDate),
      paidAt: text(item.paidAt),
   };
}

// 결제 내역 조회 GET /payments?page=0&size=10
// page는 화면 기준(1부터)으로 받아 서버 기준(0부터)으로 바꿔 보낸다.
export async function getPayments(
   page: number,
   size: number,
   signal?: AbortSignal,
): Promise<PaymentPage> {
   const query = new URLSearchParams({ page: String(page - 1), size: String(size) });
   const data = await apiFetch<PaymentsData | null>(`/payments?${query}`, { signal });

   const { content, totalElements, totalPages } = data ?? {};
   if (
      !Array.isArray(content) ||
      typeof totalElements !== 'number' ||
      typeof totalPages !== 'number'
   ) {
      throw new ApiError('UNKNOWN', FAILED);
   }
   return { items: content.map(toRecord), totalCount: totalElements, totalPages };
}

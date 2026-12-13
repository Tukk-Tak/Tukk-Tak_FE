import { ApiError, apiFetch } from '@/shared/lib/apiClient';
import type { PaidPlanName } from '@/shared/config/plans';
import type { AdminPayment, AdminPaymentPage, PaymentMethod, PaymentStatus } from '../types';

const FAILED = '결제 내역을 불러오지 못했어요. 잠시 후 다시 시도해주세요';

const PLAN_NAMES: readonly PaidPlanName[] = ['BASIC', 'PREMIUM'];
const METHODS: readonly PaymentMethod[] = ['TOSS', 'KAKAOPAY'];
const STATUSES: readonly PaymentStatus[] = ['PAID', 'FAILED', 'CANCELED'];

// 아는 값이면 그대로, 아니면 null이다. 값 하나를 모른다고 목록 전체를 못 보여 주지는 않는다.
const oneOf = <T extends string>(values: readonly T[], value: unknown): T | null =>
   values.find((candidate) => candidate === value) ?? null;

function toPayment(value: unknown): AdminPayment {
   const item = (typeof value === 'object' && value !== null ? value : {}) as Record<
      string,
      unknown
   >;
   if (typeof item.orderId !== 'string' || typeof item.amount !== 'number') {
      throw new ApiError('UNKNOWN', FAILED);
   }
   return {
      orderId: item.orderId,
      paidAt: typeof item.paidAt === 'string' ? item.paidAt : '',
      memberNickname: typeof item.nickname === 'string' ? item.nickname : '',
      plan: oneOf(PLAN_NAMES, item.planName),
      amount: item.amount,
      method: oneOf(METHODS, item.method),
      status: oneOf(STATUSES, item.status),
   };
}

interface GetAdminPaymentsParams {
   page: number; // 1부터
   size: number; // 1~50
}

// 결제 내역 조회 GET /admin/payments?page=0&size=10
// page는 화면 기준(1부터)으로 받아 서버 기준(0부터)으로 바꿔 보낸다. 최신 결제부터 온다.
export async function getAdminPayments({
   page,
   size,
}: GetAdminPaymentsParams): Promise<AdminPaymentPage> {
   const query = new URLSearchParams({ page: String(page - 1), size: String(size) });
   const data = await apiFetch<Record<string, unknown> | null>(`/admin/payments?${query}`);

   const { content, totalElements, totalPages } = data ?? {};
   if (
      !Array.isArray(content) ||
      typeof totalElements !== 'number' ||
      typeof totalPages !== 'number'
   ) {
      throw new ApiError('UNKNOWN', FAILED);
   }
   return { items: content.map(toPayment), totalCount: totalElements, totalPages };
}

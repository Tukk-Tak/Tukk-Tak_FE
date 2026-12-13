import type { PaidPlanName } from '@/shared/config/plans';
import { ApiError, apiFetch } from '@/shared/lib/apiClient';
import type { PaymentQuote } from '../types';
import { isDateText, isPositiveInteger } from './guards';

// 결제 미리보기 GET /payments/quote?planName=BASIC&months=2
// 금액과 이용 기간은 서버가 정한다. (같거나 높은 플랜의 이용권이 남아 있으면 그 뒤에 이어지고, 업그레이드는 오늘부터다.)
export async function getQuote(
   planName: PaidPlanName,
   months: number,
   signal?: AbortSignal,
): Promise<PaymentQuote> {
   const query = new URLSearchParams({ planName, months: String(months) });
   const data = await apiFetch<Partial<PaymentQuote> | null>(`/payments/quote?${query}`, {
      signal,
   });

   const { monthlyPrice, amount, startDate, endDate } = data ?? {};
   if (
      !isPositiveInteger(monthlyPrice) ||
      !isPositiveInteger(amount) ||
      !isDateText(startDate) ||
      !isDateText(endDate)
   ) {
      throw new ApiError('UNKNOWN', '결제 정보를 불러오지 못했어요. 잠시 후 다시 시도해주세요');
   }
   return { planName, months, monthlyPrice, amount, startDate, endDate };
}

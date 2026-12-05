import { ApiError, apiFetch } from '@/shared/lib/apiClient';
import type { ConfirmedPayment, ConfirmPayload } from '../types';
import { isDateText, isPositiveInteger, isText } from './guards';

// 결제 승인 POST /payments/confirm
// 결제창에서 돌아온 뒤 한 번 부른다. 성공해야 실제로 결제가 끝나고 이용권이 생긴다.
export async function confirmPayment(payload: ConfirmPayload): Promise<ConfirmedPayment> {
   const data = await apiFetch<Partial<ConfirmedPayment> | null>('/payments/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
   });

   const { orderId, planName, months, amount, startDate, endDate } = data ?? {};
   if (
      !isText(orderId) ||
      (planName !== 'BASIC' && planName !== 'PREMIUM') ||
      !isPositiveInteger(months) ||
      !isPositiveInteger(amount) ||
      !isDateText(startDate) ||
      !isDateText(endDate)
   ) {
      // 승인은 됐을 수 있으므로 "실패"라고 단정하지 않는다. (다시 확인하면 이미 처리된 결제로 알려 준다.)
      throw new ApiError('UNKNOWN', '결제 결과를 확인하지 못했어요. 다시 확인해주세요');
   }
   return { orderId, planName, months, amount, startDate, endDate };
}

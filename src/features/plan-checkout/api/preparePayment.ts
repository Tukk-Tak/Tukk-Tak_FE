import type { PaidPlanName } from '@/shared/config/plans';
import { ApiError, apiFetch } from '@/shared/lib/apiClient';
import type { PaymentMethod, PreparedPayment } from '../types';
import { isPositiveInteger, isText } from './guards';

interface PreparePayload {
   method: PaymentMethod;
   planName: PaidPlanName;
   months: number;
}

interface PreparedData {
   orderId?: unknown;
   orderName?: unknown;
   amount?: unknown;
   redirectPcUrl?: unknown;
   redirectMobileUrl?: unknown;
}

const FAILED = '결제를 시작하지 못했어요. 잠시 후 다시 시도해주세요';

// 결제창 주소는 https만 연다. (응답이 잘못됐을 때 javascript: 같은 주소로 이동하지 않게)
const isPaymentUrl = (value: unknown): value is string =>
   isText(value) && value.startsWith('https://');

// 결제 준비 POST /payments/prepare
// 서버가 주문번호와 금액을 정한다. 카카오페이는 결제창 주소도 함께 준다.
// 약관에 동의해야만 부를 수 있으므로 termsAgreed는 항상 true이다.
export async function preparePayment({
   method,
   planName,
   months,
}: PreparePayload): Promise<PreparedPayment> {
   const data = await apiFetch<PreparedData | null>('/payments/prepare', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ method, planName, months, termsAgreed: true }),
   });

   const { orderId, orderName, amount, redirectPcUrl, redirectMobileUrl } = data ?? {};
   if (!isText(orderId) || !isText(orderName) || !isPositiveInteger(amount)) {
      throw new ApiError('UNKNOWN', FAILED);
   }
   if (method === 'TOSS') return { method, orderId, orderName, amount };

   if (!isPaymentUrl(redirectPcUrl) || !isPaymentUrl(redirectMobileUrl)) {
      throw new ApiError('UNKNOWN', FAILED);
   }
   return { method, orderId, orderName, amount, redirectPcUrl, redirectMobileUrl };
}

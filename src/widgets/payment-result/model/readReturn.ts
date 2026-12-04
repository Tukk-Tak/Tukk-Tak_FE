import { readPendingOrder, type ConfirmPayload } from '@/features/plan-checkout';

// 결제창에서 돌아온 주소에서 승인 요청에 필요한 값을 읽는다. 값이 모자라면 null이다.
// 토스는 paymentKey·orderId·amount를, 카카오페이는 pg_token을 붙여 돌려보낸다.
export function readReturn(params: URLSearchParams): ConfirmPayload | null {
   const orderId = params.get('orderId');

   const paymentKey = params.get('paymentKey');
   if (paymentKey) {
      const amount = Number(params.get('amount'));
      if (!orderId || !Number.isInteger(amount) || amount <= 0) return null;
      return { method: 'TOSS', orderId, paymentKey, amount };
   }

   const pgToken = params.get('pg_token');
   if (!pgToken) return null;
   // 주소에 주문번호가 없으면 결제창으로 떠나기 전에 적어 둔 것을 쓴다.
   const pending = readPendingOrder();
   const kakaoOrderId = orderId ?? (pending?.method === 'KAKAOPAY' ? pending.orderId : null);
   return kakaoOrderId ? { method: 'KAKAOPAY', orderId: kakaoOrderId, pgToken } : null;
}

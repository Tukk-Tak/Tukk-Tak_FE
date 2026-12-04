import { refreshPlan } from '@/entities/plan';
import { toApiError } from '@/shared/lib/apiClient';
import { confirmPayment } from '../api/confirmPayment';
import type { ConfirmedPayment, ConfirmPayload } from '../types';
import { clearPendingOrder } from './pendingOrder';

// 같은 주문의 승인 요청이 진행 중이거나 성공했으면 그 결과를 함께 쓴다.
// (개발 모드의 이펙트 이중 실행, 화면을 다시 그리는 일로 승인이 두 번 나가지 않게)
// 실패한 것은 비워서 "다시 확인"으로 새로 요청할 수 있게 한다. 새로고침하면 기록이 사라지며, 그때의 중복은 서버가 알려 준다.
const requests = new Map<string, Promise<ConfirmedPayment>>();

// 승인된 주문의 뒤처리. 화면을 떠난 뒤에 응답이 와도 해야 하므로 화면이 아니라 요청에 붙인다.
function settle(orderId: string) {
   clearPendingOrder(orderId);
   void refreshPlan();
}

async function confirmAndSettle(payload: ConfirmPayload): Promise<ConfirmedPayment> {
   try {
      const payment = await confirmPayment(payload);
      settle(payload.orderId);
      return payment;
   } catch (error) {
      // 이미 승인된 주문도 결제가 끝난 것이다.
      if (toApiError(error).code === 'PAYMENT-ALREADY-PROCESSED') settle(payload.orderId);
      throw error;
   }
}

export function confirmPaymentOnce(payload: ConfirmPayload): Promise<ConfirmedPayment> {
   let request = requests.get(payload.orderId);
   if (!request) {
      request = confirmAndSettle(payload);
      requests.set(payload.orderId, request);
      request.catch(() => requests.delete(payload.orderId));
   }
   return request;
}

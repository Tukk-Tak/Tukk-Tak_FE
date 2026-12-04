import { confirmPayment } from '../api/confirmPayment';
import type { ConfirmedPayment, ConfirmPayload } from '../types';

// 같은 주문의 승인 요청이 진행 중이거나 성공했으면 그 결과를 함께 쓴다.
// (개발 모드의 이펙트 이중 실행, 화면을 다시 그리는 일로 승인이 두 번 나가지 않게)
// 실패한 것은 비워서 "다시 확인"으로 새로 요청할 수 있게 한다. 새로고침하면 기록이 사라지며, 그때의 중복은 서버가 알려 준다.
const requests = new Map<string, Promise<ConfirmedPayment>>();

export function confirmPaymentOnce(payload: ConfirmPayload): Promise<ConfirmedPayment> {
   let request = requests.get(payload.orderId);
   if (!request) {
      request = confirmPayment(payload);
      requests.set(payload.orderId, request);
      request.catch(() => requests.delete(payload.orderId));
   }
   return request;
}

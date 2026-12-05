import type { PaymentMethod } from '../types';

// 결제창으로 떠나기 전에 적어 두는 주문. 돌아온 주소에 주문번호가 없을 때(카카오페이) 여기서 찾는다.
// 같은 탭에서 갔다가 돌아오므로 sessionStorage에 둔다. 비밀 값은 담지 않는다.
const KEY = 'ttukttak:pending-payment';

export interface PendingOrder {
   orderId: string;
   method: PaymentMethod;
}

// 적어 두었으면 true이다. 토스는 돌아온 주소에 주문번호가 있어 적지 못해도 승인할 수 있지만,
// 카카오페이는 주소에 주문번호가 없을 수 있어 호출한 쪽이 결과를 확인해야 한다.
export function savePendingOrder(order: PendingOrder): boolean {
   try {
      window.sessionStorage.setItem(KEY, JSON.stringify(order));
      return true;
   } catch {
      return false;
   }
}

export function readPendingOrder(): PendingOrder | null {
   try {
      const raw = window.sessionStorage.getItem(KEY);
      if (!raw) return null;
      const { orderId, method } = JSON.parse(raw) as Record<string, unknown>;
      if (typeof orderId !== 'string' || (method !== 'TOSS' && method !== 'KAKAOPAY')) return null;
      return { orderId, method };
   } catch {
      return null;
   }
}

// 적어 둔 것이 그 주문일 때만 지운다. (늦게 끝난 승인이나 다시 열린 취소·실패 화면이 새로 시작한 주문의 기록을 지우지 않게)
// 어느 주문인지 모르면 부르지 않는다. 남은 기록은 다음 결제 때 덮어쓴다.
export function clearPendingOrder(orderId: string) {
   if (readPendingOrder()?.orderId !== orderId) return;
   try {
      window.sessionStorage.removeItem(KEY);
   } catch {
      // 지울 수 없어도 다음 결제 때 덮어쓴다.
   }
}

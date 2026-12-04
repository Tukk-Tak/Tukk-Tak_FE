import type { PaymentMethod } from '../types';

// 결제창으로 떠나기 전에 적어 두는 주문. 돌아온 주소에 주문번호가 없을 때(카카오페이) 여기서 찾는다.
// 같은 탭에서 갔다가 돌아오므로 sessionStorage에 둔다. 비밀 값은 담지 않는다.
const KEY = 'ttukttak:pending-payment';

export interface PendingOrder {
   orderId: string;
   method: PaymentMethod;
}

export function savePendingOrder(order: PendingOrder) {
   try {
      window.sessionStorage.setItem(KEY, JSON.stringify(order));
   } catch {
      // 저장소를 쓸 수 없으면 돌아온 주소의 값만으로 승인한다.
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

export function clearPendingOrder() {
   try {
      window.sessionStorage.removeItem(KEY);
   } catch {
      // 지울 수 없어도 다음 결제 때 덮어쓴다.
   }
}

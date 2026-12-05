'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { clearPendingOrder } from '@/features/plan-checkout';
import { useToast } from '@/shared/ui/toastContext';

// 결제창에서 취소하고 돌아온 경우. 안내를 띄우고 요금제로 돌려보낸다.
export function PaymentCanceled() {
   const router = useRouter();
   const toast = useToast();
   const orderId = useSearchParams().get('orderId');
   // 개발 모드의 이펙트 이중 실행으로 안내가 두 번 뜨지 않게 한다.
   const handled = useRef(false);

   useEffect(() => {
      if (handled.current) return;
      handled.current = true;
      if (orderId) clearPendingOrder(orderId);
      toast.show('결제를 취소했어요', { tone: 'info' });
      router.replace('/pricing');
   }, [orderId, router, toast]);

   return null;
}

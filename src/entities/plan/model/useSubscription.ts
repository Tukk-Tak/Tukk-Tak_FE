import { useCallback, useEffect, useState } from 'react';
import { toApiError } from '@/shared/lib/apiClient';
import { getSubscription } from '../api/getSubscription';
import type { Subscription } from '../types';

interface Settled {
   attempt: number;
   subscription: Subscription | null;
   message: string | null;
}

// 구독 정보를 화면에 들어올 때마다 새로 불러온다. (사용량이 바뀔 수 있어 저장해 두지 않는다.)
// usePlan과 달리 실패를 FREE로 바꾸지 않는다. 결제한 사람에게 틀린 플랜을 보여 주지 않고 오류를 알린다.
// 계정이 바뀌면 이전 계정의 정보가 남지 않게, 쓰는 쪽이 계정별 key로 이 훅을 새로 시작해야 한다.
export function useSubscription() {
   const [attempt, setAttempt] = useState(0);
   const [settled, setSettled] = useState<Settled | null>(null);

   useEffect(() => {
      // 화면을 떠나거나 조건이 바뀌면 진행 중인 요청을 끊는다. (끊긴 요청의 결과와 오류는 쓰지 않는다.)
      const controller = new AbortController();

      getSubscription(controller.signal)
         .then((subscription) => {
            if (!controller.signal.aborted) setSettled({ attempt, subscription, message: null });
         })
         .catch((error: unknown) => {
            if (!controller.signal.aborted) {
               setSettled({ attempt, subscription: null, message: toApiError(error).message });
            }
         });

      return () => {
         controller.abort();
      };
   }, [attempt]);

   const retry = useCallback(() => setAttempt((count) => count + 1), []);

   const current = settled?.attempt === attempt ? settled : null;
   if (!current) return { status: 'loading' as const, subscription: null, message: null, retry };
   if (current.subscription) {
      return {
         status: 'ready' as const,
         subscription: current.subscription,
         message: null,
         retry,
      };
   }
   return { status: 'error' as const, subscription: null, message: current.message, retry };
}

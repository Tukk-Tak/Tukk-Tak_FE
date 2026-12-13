import { useCallback, useEffect, useState } from 'react';
import { toApiError } from '@/shared/lib/apiClient';
import { getPayments } from '../api/getPayments';
import type { PaymentPage } from '../types';

interface Settled {
   page: number;
   attempt: number;
   outcome: { data: PaymentPage } | { message: string };
}

// 결제 내역을 페이지별로 불러온다. 페이지를 빠르게 바꿔도 지금 페이지의 결과만 보여 준다.
// 계정이 바뀌면 이전 계정의 내역이 남지 않게, 쓰는 쪽이 계정별 key로 이 훅을 새로 시작해야 한다.
export function usePayments(page: number, size: number) {
   const [attempt, setAttempt] = useState(0);
   const [settled, setSettled] = useState<Settled | null>(null);

   useEffect(() => {
      // 화면을 떠나거나 조건이 바뀌면 진행 중인 요청을 끊는다. (끊긴 요청의 결과와 오류는 쓰지 않는다.)
      const controller = new AbortController();

      getPayments(page, size, controller.signal)
         .then((data) => {
            if (!controller.signal.aborted) setSettled({ page, attempt, outcome: { data } });
         })
         .catch((error: unknown) => {
            if (!controller.signal.aborted) {
               setSettled({ page, attempt, outcome: { message: toApiError(error).message } });
            }
         });

      return () => {
         controller.abort();
      };
   }, [page, size, attempt]);

   const retry = useCallback(() => setAttempt((count) => count + 1), []);

   const current = settled?.page === page && settled.attempt === attempt ? settled : null;
   if (!current) return { status: 'loading' as const, retry };
   if ('message' in current.outcome) {
      return { status: 'error' as const, message: current.outcome.message, retry };
   }
   return { status: 'success' as const, ...current.outcome.data, retry };
}

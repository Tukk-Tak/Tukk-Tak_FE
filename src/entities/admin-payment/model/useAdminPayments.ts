import { useCallback, useEffect, useState } from 'react';
import { toApiError } from '@/shared/lib/apiClient';
import { getAdminPayments } from '../api/getAdminPayments';
import type { AdminPaymentPage } from '../types';

interface Settled {
   key: string;
   outcome: { data: AdminPaymentPage } | { message: string };
}

// 결제 내역을 페이지별로 불러온다. 빠르게 넘겨도 지금 페이지의 결과만 보여 준다.
export function useAdminPayments(page: number, size: number) {
   const [attempt, setAttempt] = useState(0);
   const [settled, setSettled] = useState<Settled | null>(null);
   const key = JSON.stringify([page, size, attempt]);

   useEffect(() => {
      let ignore = false;

      getAdminPayments({ page, size })
         .then((data) => {
            if (!ignore) setSettled({ key, outcome: { data } });
         })
         .catch((error: unknown) => {
            if (!ignore) setSettled({ key, outcome: { message: toApiError(error).message } });
         });

      return () => {
         ignore = true;
      };
   }, [page, size, key]);

   const retry = useCallback(() => setAttempt((count) => count + 1), []);

   const current = settled?.key === key ? settled : null;
   if (!current) return { status: 'loading' as const, retry };
   if ('message' in current.outcome) {
      return { status: 'error' as const, message: current.outcome.message, retry };
   }
   return { status: 'success' as const, ...current.outcome.data, retry };
}

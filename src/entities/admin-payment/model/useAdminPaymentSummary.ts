import { useCallback, useEffect, useState } from 'react';
import { toApiError } from '@/shared/lib/apiClient';
import { getAdminPaymentSummary } from '../api/getAdminPaymentSummary';
import type { AdminPaymentSummary } from '../types';

interface Settled {
   attempt: number;
   outcome: { data: AdminPaymentSummary } | { message: string };
}

// 매출 요약을 불러온다. 다시 시도하면 처음부터 다시 불러온다.
export function useAdminPaymentSummary() {
   const [attempt, setAttempt] = useState(0);
   const [settled, setSettled] = useState<Settled | null>(null);

   useEffect(() => {
      let ignore = false;

      getAdminPaymentSummary()
         .then((data) => {
            if (!ignore) setSettled({ attempt, outcome: { data } });
         })
         .catch((error: unknown) => {
            if (!ignore) setSettled({ attempt, outcome: { message: toApiError(error).message } });
         });

      return () => {
         ignore = true;
      };
   }, [attempt]);

   const retry = useCallback(() => setAttempt((count) => count + 1), []);

   const current = settled?.attempt === attempt ? settled : null;
   if (!current) return { status: 'loading' as const, retry };
   if ('message' in current.outcome) {
      return { status: 'error' as const, message: current.outcome.message, retry };
   }
   return { status: 'success' as const, summary: current.outcome.data, retry };
}

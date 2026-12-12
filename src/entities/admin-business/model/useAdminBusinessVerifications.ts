import { useCallback, useEffect, useState } from 'react';
import { toApiError } from '@/shared/lib/apiClient';
import { getAdminBusinessVerifications } from '../api/getAdminBusinessVerifications';
import type { BusinessVerificationPage, VerificationStatus } from '../types';

interface Settled {
   key: string;
   outcome: { data: BusinessVerificationPage } | { message: string };
}

// 인증 내역을 페이지·상태별로 불러온다. 빠르게 바꿔도 지금 조건의 결과만 보여 준다.
export function useAdminBusinessVerifications(
   page: number,
   size: number,
   status: VerificationStatus | null,
) {
   const [attempt, setAttempt] = useState(0);
   const [settled, setSettled] = useState<Settled | null>(null);
   const key = JSON.stringify([page, size, status, attempt]);

   useEffect(() => {
      let ignore = false;

      getAdminBusinessVerifications({ page, size, status })
         .then((data) => {
            if (!ignore) setSettled({ key, outcome: { data } });
         })
         .catch((error: unknown) => {
            if (!ignore) setSettled({ key, outcome: { message: toApiError(error).message } });
         });

      return () => {
         ignore = true;
      };
   }, [page, size, status, key]);

   const retry = useCallback(() => setAttempt((count) => count + 1), []);

   const current = settled?.key === key ? settled : null;
   if (!current) return { status: 'loading' as const, retry };
   if ('message' in current.outcome) {
      return { status: 'error' as const, message: current.outcome.message, retry };
   }
   return { status: 'success' as const, ...current.outcome.data, retry };
}

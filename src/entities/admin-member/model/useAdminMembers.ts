import { useCallback, useEffect, useState } from 'react';
import { toApiError } from '@/shared/lib/apiClient';
import { getAdminMembers } from '../api/getAdminMembers';
import type { AdminMemberPage } from '../types';

interface Settled {
   key: string;
   outcome: { data: AdminMemberPage } | { message: string };
}

// 회원 목록을 페이지·검색어별로 불러온다. 빠르게 바꿔도 지금 조건의 결과만 보여 준다.
export function useAdminMembers(page: number, size: number, keyword: string) {
   const [attempt, setAttempt] = useState(0);
   const [settled, setSettled] = useState<Settled | null>(null);
   const key = JSON.stringify([page, size, keyword, attempt]);

   useEffect(() => {
      let ignore = false;

      getAdminMembers({ page, size, keyword })
         .then((data) => {
            if (!ignore) setSettled({ key, outcome: { data } });
         })
         .catch((error: unknown) => {
            if (!ignore) setSettled({ key, outcome: { message: toApiError(error).message } });
         });

      return () => {
         ignore = true;
      };
   }, [page, size, keyword, key]);

   const retry = useCallback(() => setAttempt((count) => count + 1), []);

   const current = settled?.key === key ? settled : null;
   if (!current) return { status: 'loading' as const, retry };
   if ('message' in current.outcome) {
      return { status: 'error' as const, message: current.outcome.message, retry };
   }
   return { status: 'success' as const, ...current.outcome.data, retry };
}

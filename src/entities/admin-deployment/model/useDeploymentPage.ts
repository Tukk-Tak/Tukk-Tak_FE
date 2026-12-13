import { useCallback, useEffect, useState } from 'react';
import { toApiError } from '@/shared/lib/apiClient';
import type { AdminDeploymentPage, AdminDeploymentQuery } from '../types';

interface Settled<Item> {
   key: string;
   outcome: { data: AdminDeploymentPage<Item> } | { message: string };
}

// 목록을 페이지·검색어별로 불러온다. 빠르게 바꿔도 지금 조건의 결과만 보여 준다.
// fetchPage는 렌더링마다 바뀌지 않는 함수여야 한다.
export function useDeploymentPage<Item>(
   fetchPage: (query: AdminDeploymentQuery) => Promise<AdminDeploymentPage<Item>>,
   { page, size, keyword }: AdminDeploymentQuery,
) {
   const [attempt, setAttempt] = useState(0);
   const [settled, setSettled] = useState<Settled<Item> | null>(null);
   const key = JSON.stringify([page, size, keyword, attempt]);

   useEffect(() => {
      let ignore = false;

      fetchPage({ page, size, keyword })
         .then((data) => {
            if (!ignore) setSettled({ key, outcome: { data } });
         })
         .catch((error: unknown) => {
            if (!ignore) setSettled({ key, outcome: { message: toApiError(error).message } });
         });

      return () => {
         ignore = true;
      };
   }, [fetchPage, page, size, keyword, key]);

   const retry = useCallback(() => setAttempt((count) => count + 1), []);

   const current = settled?.key === key ? settled : null;
   if (!current) return { status: 'loading' as const, retry };
   if ('message' in current.outcome) {
      return { status: 'error' as const, message: current.outcome.message, retry };
   }
   return { status: 'success' as const, ...current.outcome.data, retry };
}

export type DeploymentPageState<Item> = ReturnType<typeof useDeploymentPage<Item>>;

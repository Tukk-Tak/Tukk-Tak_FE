import { useCallback, useEffect, useState } from 'react';
import { toApiError } from '@/shared/lib/apiClient';
import { getAiUsage } from '../api/getAiUsage';
import type { AiUsagePage, AiUsageUnit } from '../types';

interface Settled {
   key: string;
   outcome: { data: AiUsagePage } | { message: string };
}

// AI 사용 횟수를 단위·구간별로 불러온다. 빠르게 바꿔도 지금 조건의 결과만 보여 준다.
export function useAiUsage(unit: AiUsageUnit, page: number) {
   const [attempt, setAttempt] = useState(0);
   const [settled, setSettled] = useState<Settled | null>(null);
   const key = JSON.stringify([unit, page, attempt]);

   useEffect(() => {
      let ignore = false;

      getAiUsage(unit, page)
         .then((data) => {
            if (!ignore) setSettled({ key, outcome: { data } });
         })
         .catch((error: unknown) => {
            if (!ignore) setSettled({ key, outcome: { message: toApiError(error).message } });
         });

      return () => {
         ignore = true;
      };
   }, [unit, page, key]);

   const retry = useCallback(() => setAttempt((count) => count + 1), []);

   const current = settled?.key === key ? settled : null;
   if (!current) return { status: 'loading' as const, retry };
   if ('message' in current.outcome) {
      return { status: 'error' as const, message: current.outcome.message, retry };
   }
   return { status: 'success' as const, usage: current.outcome.data, retry };
}

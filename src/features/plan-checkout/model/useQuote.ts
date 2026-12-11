import { useCallback, useEffect, useState } from 'react';
import type { PaidPlanName } from '@/shared/config/plans';
import { isUnauthorizedError, toApiError } from '@/shared/lib/apiClient';
import { getQuote } from '../api/getQuote';
import type { PaymentQuote } from '../types';

// 개월 수를 입력하는 도중에는 묻지 않고, 이만큼 멈추면 묻는다.
const DEBOUNCE_MS = 400;

interface Settled {
   key: string;
   quote: PaymentQuote | null;
   message: string | null;
}

// 고른 플랜과 개월 수의 금액·이용 기간을 서버에서 받는다. months가 null(유효하지 않음)이면 묻지 않는다.
// 지금 입력에 대한 결과만 돌려주므로, 입력을 바꾸면 새 결과가 올 때까지 loading이다.
export function useQuote(planName: PaidPlanName, months: number | null) {
   const [attempt, setAttempt] = useState(0);
   const [settled, setSettled] = useState<Settled | null>(null);
   const key = `${planName}:${months}:${attempt}`;

   useEffect(() => {
      if (months === null) return;
      // 화면을 떠나거나 조건이 바뀌면 진행 중인 요청을 끊는다. (끊긴 요청의 결과와 오류는 쓰지 않는다.)
      const controller = new AbortController();

      const timer = window.setTimeout(() => {
         getQuote(planName, months, controller.signal)
            .then((quote) => {
               if (!controller.signal.aborted) setSettled({ key, quote, message: null });
            })
            .catch((error: unknown) => {
               if (controller.signal.aborted) return;
               // 로그인이 만료된 경우는 apiClient가 이미 안내한다.
               const message = isUnauthorizedError(error) ? null : toApiError(error).message;
               setSettled({ key, quote: null, message });
            });
      }, DEBOUNCE_MS);

      return () => {
         controller.abort();
         window.clearTimeout(timer);
      };
   }, [planName, months, key]);

   const retry = useCallback(() => setAttempt((count) => count + 1), []);

   const current = months !== null && settled?.key === key ? settled : null;
   return {
      quote: current?.quote ?? null,
      error: current?.message ?? null,
      loading: months !== null && current === null,
      retry,
   };
}

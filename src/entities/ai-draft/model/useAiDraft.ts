'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { toApiError, type ApiError } from '@/shared/lib/apiClient';
import { getAiDraft } from '../api/getAiDraft';
import type { AiDraftResult } from '../types';

type AiDraftState =
   | { status: 'loading' }
   | { status: 'error'; error: ApiError }
   | { status: 'ready'; result: AiDraftResult };

// 만드는 중일 때 결과를 다시 확인하는 간격. 보통 1분 안팎이라 가볍게 확인한다.
const POLL_INTERVAL_MS = 4000;

// 이 상태 코드는 기다려도 달라지지 않는다. (로그인 풀림, 남의 초안, 없는 초안)
const FINAL_STATUSES = [401, 403, 404];

// AI 초안 결과를 불러온다. 만드는 중이면 완성이나 실패가 될 때까지 계속 확인하고, 끝난 뒤에는 멈춘다.
// 확인 도중 잠깐 연결이 끊기는 정도는 화면을 오류로 바꾸지 않고 다음 확인에서 다시 시도한다.
export function useAiDraft(draftId: number, enabled: boolean) {
   const [state, setState] = useState<AiDraftState>({ status: 'loading' });
   const [attempt, setAttempt] = useState(0);
   const hasResultRef = useRef(false);

   useEffect(() => {
      if (!enabled) return;
      const controller = new AbortController();
      let timer: ReturnType<typeof setTimeout> | undefined;

      const check = async () => {
         try {
            const result = await getAiDraft(draftId, controller.signal);
            if (controller.signal.aborted) return;
            hasResultRef.current = true;
            setState({ status: 'ready', result });
            if (result.status === 'PENDING') timer = setTimeout(check, POLL_INTERVAL_MS);
         } catch (error) {
            if (controller.signal.aborted) return;
            const failure = toApiError(error);
            const canKeepWaiting =
               hasResultRef.current && !FINAL_STATUSES.includes(failure.status ?? 0);
            if (canKeepWaiting) timer = setTimeout(check, POLL_INTERVAL_MS);
            else setState({ status: 'error', error: failure });
         }
      };
      void check();

      return () => {
         controller.abort();
         clearTimeout(timer);
      };
   }, [draftId, enabled, attempt]);

   const retry = useCallback(() => {
      hasResultRef.current = false;
      setState({ status: 'loading' });
      setAttempt((count) => count + 1);
   }, []);

   return { state, retry };
}

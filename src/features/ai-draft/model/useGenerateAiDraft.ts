'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { getAiDraftPath } from '@/shared/config/routes';
import { isUnauthorizedError, toApiError } from '@/shared/lib/apiClient';
import { useSingleFlight } from '@/shared/lib/useSingleFlight';
import { useToast } from '@/shared/ui/toastContext';
import { generateAiDraft } from '../api/generateAiDraft';
import { toGenerateRequest } from './toGenerateRequest';
import type { AiDraftValues } from './values';

// 입력한 값으로 AI 초안 생성을 요청하고, 접수되면 초안 확인 화면(만드는 중)으로 보낸다.
// 횟수를 쓰는 요청이라 연타나 더블 클릭으로 두 번 보내지 않게 막는다. 실패하면 서버가 준 문구를 토스트로 보여 준다.
export function useGenerateAiDraft() {
   const router = useRouter();
   const toast = useToast();
   const { run, pending } = useSingleFlight();
   // 응답을 기다리다가 다른 화면으로 나간 경우에는, 늦게 온 결과로 화면을 옮기거나 안내를 띄우지 않는다.
   // (접수된 초안은 서버에서 계속 만들어지고, 완성되면 알림이 온다.)
   const activeRef = useRef(true);
   useEffect(() => {
      activeRef.current = true;
      return () => {
         activeRef.current = false;
      };
   }, []);

   const generate = (values: AiDraftValues) =>
      run(async () => {
         const request = toGenerateRequest(values);
         if (!request) return;
         try {
            const draftId = await generateAiDraft(request);
            if (activeRef.current) router.push(getAiDraftPath(draftId));
         } catch (error) {
            // 로그인 시간이 지난 경우는 apiClient가 이미 안내했다.
            if (isUnauthorizedError(error) || !activeRef.current) return;
            toast.show(toApiError(error).message, { tone: 'error' });
         }
      });

   return { generate, pending };
}

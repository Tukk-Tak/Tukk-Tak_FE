import { useCallback, useEffect, useState } from 'react';
import { toApiError } from '@/shared/lib/apiClient';
import { getMyProfile } from '../api/getMyProfile';
import type { MemberProfile } from '../types';

interface Settled {
   attempt: number;
   profile: MemberProfile | null;
   message: string | null;
}

// 마이페이지 회원 정보를 불러온다. 실패하면 이유와 다시 시도(retry)를 돌려준다.
// 계정이 바뀌어도(다른 탭에서 다른 계정으로 로그인) 이전 계정의 정보가 남지 않게, 쓰는 쪽이 계정별 key로 이 훅을 새로 시작해야 한다.
export function useMyProfile() {
   const [attempt, setAttempt] = useState(0);
   const [settled, setSettled] = useState<Settled | null>(null);

   useEffect(() => {
      // 화면을 떠나거나 조건이 바뀌면 진행 중인 요청을 끊는다. (끊긴 요청의 결과와 오류는 쓰지 않는다.)
      const controller = new AbortController();

      getMyProfile(controller.signal)
         .then((profile) => {
            if (!controller.signal.aborted) setSettled({ attempt, profile, message: null });
         })
         .catch((error: unknown) => {
            if (!controller.signal.aborted)
               setSettled({ attempt, profile: null, message: toApiError(error).message });
         });

      return () => {
         controller.abort();
      };
   }, [attempt]);

   const retry = useCallback(() => setAttempt((count) => count + 1), []);

   // 지금 시도의 결과가 아직 없으면 불러오는 중이다.
   const current = settled?.attempt === attempt ? settled : null;
   if (!current) return { status: 'loading' as const, profile: null, message: null, retry };
   if (current.profile) {
      return { status: 'ready' as const, profile: current.profile, message: null, retry };
   }
   return { status: 'error' as const, profile: null, message: current.message, retry };
}

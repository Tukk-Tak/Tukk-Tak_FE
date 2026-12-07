'use client';

import { useEffect } from 'react';
import { useToast } from '@/shared/ui/toastContext';
import { consumeExpiredNotice } from '../model/sessionStore';
import { useSession } from '../model/useSession';

const EXPIRED_TITLE = '로그인 시간이 지나서 로그아웃됐어요';
// 설명이 붙은 토스트는 기본(4초)보다 길게(6초) 보인다. 글을 쓰다가 만료되면 놓치기 쉬워서 할 일을 설명으로 붙인다.
const EXPIRED_DESCRIPTION = '다시 로그인해주세요';

// 로그인 시간이 지나 자동으로 로그아웃되면 이유를 토스트로 알려 준다.
// 어느 화면에서 만료되든 보이도록 루트 레이아웃에 한 번만 둔다. (직접 로그아웃한 경우에는 띄우지 않는다.)
export function SessionExpiredNotice() {
   const { expired } = useSession();
   const toast = useToast();

   useEffect(() => {
      if (expired && consumeExpiredNotice()) {
         toast.show(EXPIRED_TITLE, { tone: 'info', description: EXPIRED_DESCRIPTION });
      }
   }, [expired, toast]);

   return null;
}

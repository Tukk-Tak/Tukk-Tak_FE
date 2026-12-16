import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { takeRedirectAfterSignOut } from './sessionStore';
import { useSession } from './useSession';
import { useSessionEnd } from './useSessionEnd';

interface UseMemberOnlyOptions {
   // 저장하지 않은 내용이 있는지. 로그인이 풀렸을 때 있으면 바로 내보내지 않고 sessionEnded를 true로 돌려준다.
   hasUnsaved?: boolean;
}

// 마이페이지·글쓰기처럼 로그인한 사용자만 쓸 수 있는 화면에서 다음 두 경우를 처리한다.
// - 처음부터 로그인하지 않은 사용자: 로그인 페이지로 보낸다.
// - 보던 중에 로그인이 풀린 사용자(직접 로그아웃, 시간이 지난 만료): 메인으로 보낸다. 로그아웃할 때 이동할 곳을 따로 정했다면
//   그곳으로 보낸다. (예: 회원 탈퇴 뒤 메인, 비밀번호 변경 뒤 로그인) 저장하지 않은 내용이 있으면 이동하지 않고 sessionEnded를 알려서
//   화면이 모달(SessionEndedModal)을 띄우게 한다. 그동안에도 화면은 그대로 보인다.
// allowed가 true일 때만 화면을 그리면, 세션을 확인하는 동안과 이동하는 동안 비로그인 사용자에게 화면이 보이지 않는다.
// TODO: 로그인 후 원래 가려던 화면으로 돌아오는 기능이 생기면 이동 경로를 함께 넘긴다. (지금은 /login으로만 보낸다.)
export function useMemberOnly({ hasUnsaved = false }: UseMemberOnlyOptions = {}) {
   const router = useRouter();
   const { status, user } = useSession();
   const { wasSignedIn, promptOpen } = useSessionEnd({ hasUnsaved });

   useEffect(() => {
      if (status === 'ready' && !user && !wasSignedIn) {
         router.replace(takeRedirectAfterSignOut() ?? '/login');
      }
   }, [status, user, wasSignedIn, router]);

   return {
      allowed: (status === 'ready' && user !== null) || promptOpen,
      sessionEnded: promptOpen,
   };
}

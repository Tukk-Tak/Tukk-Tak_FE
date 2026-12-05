import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { takeRedirectAfterSignOut } from './sessionStore';
import { useSession } from './useSession';

// 에디터처럼 로그인한 사용자만 들어올 수 있지만, 들어온 뒤에는 로그인이 풀려도 내보내지 않는 화면에서 쓴다.
// (편집 중에 로그인 화면으로 보내면 저장하지 않은 내용이 사라진다. 들어온 뒤에도 내보내야 하는 화면은 useMemberOnly를 쓴다.)
// entered가 true일 때만 화면을 그리면, 세션을 확인하는 동안과 이동하는 동안 비로그인 사용자에게 화면이 보이지 않는다.
export function useMemberEntry() {
   const router = useRouter();
   const { status, user } = useSession();
   const [entered, setEntered] = useState(false);

   // 한 번 로그인이 확인되면 true로 남는다. (렌더링 중에 바꿔서 로그인 확인 직후 바로 화면을 그린다.)
   if (user && !entered) setEntered(true);

   useEffect(() => {
      if (!entered && status === 'ready' && !user) {
         router.replace(takeRedirectAfterSignOut() ?? '/login');
      }
   }, [entered, status, user, router]);

   return { entered };
}

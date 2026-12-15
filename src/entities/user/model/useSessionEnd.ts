import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { HOME_PATH } from '@/shared/config/routes';
import { holdSessionExit } from './sessionExitHold';
import { takeRedirectAfterSignOut } from './sessionStore';
import { useSession } from './useSession';

interface UseSessionEndOptions {
   // 저장하지 않은 내용이 있는지. 있으면 로그인이 풀려도 바로 내보내지 않고 안내 모달을 띄울 수 있게 알려 준다.
   hasUnsaved?: boolean;
   // false면 아무것도 하지 않는다. (화면의 일부 단계에서만 필요할 때)
   enabled?: boolean;
}

// 이 화면에서 로그인해 있던 사용자의 로그인이 풀렸을 때(직접 로그아웃, 시간이 지난 만료, 다른 탭의 로그아웃) 처리한다.
// - 저장하지 않은 내용이 없으면: 메인으로 보낸다. (로그아웃할 때 이동할 곳을 따로 정했다면 그곳으로. 예: 비밀번호 변경 뒤 로그인)
// - 저장하지 않은 내용이 있으면: 이동하지 않고 promptOpen을 true로 돌려준다. 호출한 화면이 모달을 띄워 선택하게 한다.
//   (바로 내보내면 쓰던 내용이 사라진다. 다른 탭에서 다시 로그인하면 ended가 풀려 모달이 저절로 닫힌다.)
// 처음부터 로그인하지 않은 사용자는 다루지 않는다. (그런 사용자를 로그인 화면으로 보내는 것은 useMemberOnly·useMemberEntry의 일이다.)
export function useSessionEnd({ hasUnsaved = false, enabled = true }: UseSessionEndOptions = {}) {
   const router = useRouter();
   const { status, user } = useSession();
   const [wasSignedIn, setWasSignedIn] = useState(false);

   // 한 번 로그인이 확인되면 true로 남는다. (렌더링 중에 바꿔서 로그인 확인 직후부터 바로 반영한다.)
   if (user && !wasSignedIn) setWasSignedIn(true);

   const ended = wasSignedIn && status === 'ready' && !user;

   // 저장하지 않은 내용이 있는 동안은 "나가기 보류 중"으로 등록한다. 헤더의 로그아웃 메뉴가 이동하지 않고 이 화면에 맡기게 하려는 것이다.
   useEffect(() => {
      if (!enabled || !hasUnsaved) return;
      return holdSessionExit();
   }, [enabled, hasUnsaved]);

   useEffect(() => {
      if (!enabled || !ended || hasUnsaved) return;
      router.replace(takeRedirectAfterSignOut() ?? HOME_PATH);
   }, [enabled, ended, hasUnsaved, router]);

   return { wasSignedIn, ended, promptOpen: enabled && ended && hasUnsaved };
}

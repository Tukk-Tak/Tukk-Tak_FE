import { useEffect, useState } from 'react';
import { fetchMe } from '../api/getMe';
import { isAdmin } from './isAdmin';

// 서버에서 지금 관리자인지 확인한 결과.
// - checking: 확인 중 / admin: 관리자 / not-admin: 관리자가 아님 / failed: 확인하지 못함(서버 오류, 네트워크 끊김 등)
export type VerifiedAdminStatus = 'checking' | 'admin' | 'not-admin' | 'failed';

// 저장해 둔 사용자 정보(캐시)가 아니라 서버에 지금 물어서 관리자인지 확인한다.
// 세션의 사용자 정보는 서버 조회가 실패하면 마지막으로 저장해 둔 값으로 물러나므로(getMe), 거기에 ADMIN이 남아 있어도
// 지금도 관리자라는 뜻이 아니다. 관리자 화면처럼 확인하지 못했을 때 열어 주면 위험한 곳은 이 확인을 거친다.
// account가 null이면 확인하지 않는다. (관리자 계정으로 보일 때만 닉네임을 넘긴다.) 계정이 바뀌거나 null이 되면 결과를 비우고 다시 확인한다.
// 확인 도중 401이 나면 apiClient가 로그아웃 처리를 하므로, 여기서는 확인하지 못한 것으로만 본다.
export function useVerifiedAdmin(account: string | null) {
   const [result, setResult] = useState<'admin' | 'not-admin' | 'failed' | null>(null);
   const [attempt, setAttempt] = useState(0);
   const [checkedAccount, setCheckedAccount] = useState(account);

   // 다른 계정이거나 로그아웃한 뒤의 결과가 남아 있지 않도록, 계정이 바뀌면 바로 비운다. (렌더링 중에 바꿔서 한 프레임도 옛 결과를 쓰지 않는다.)
   if (checkedAccount !== account) {
      setCheckedAccount(account);
      setResult(null);
   }

   useEffect(() => {
      if (account === null) return;
      let cancelled = false;
      fetchMe()
         .then((user) => {
            if (!cancelled) setResult(isAdmin(user) ? 'admin' : 'not-admin');
         })
         .catch(() => {
            if (!cancelled) setResult('failed');
         });
      return () => {
         cancelled = true;
      };
   }, [account, attempt]);

   const status: VerifiedAdminStatus = account === null || result === null ? 'checking' : result;

   // 확인하지 못했을 때 다시 확인한다.
   const retry = () => {
      setResult(null);
      setAttempt((count) => count + 1);
   };

   return { status, retry };
}

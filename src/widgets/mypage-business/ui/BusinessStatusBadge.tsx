'use client';

import { useSession } from '@/entities/user/model/useSession';
import { useReverifying } from '../model/reverifyStore';

// 사업자 인증 화면 머리말 오른쪽의 상태 배지. 세션을 확인하기 전에는 보여 주지 않는다. (잘못된 상태가 잠깐 보이지 않게)
// 수정하려고 다시 인증하는 중에는 "미인증"으로 보여 준다.
// 문구가 바뀌면 스크린 리더가 읽도록 바깥 요소를 role="status"로 항상 둔다. (읽기 영역은 문구가 바뀌기 전부터 있어야 알려 준다.)
export function BusinessStatusBadge() {
   const { status, user } = useSession();
   const reverifying = useReverifying();

   const ready = status === 'ready' && user !== null;
   const verified = ready && user.isBusinessVerified && !reverifying;

   return (
      <div role="status">
         {ready && (
            <span
               className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${
                  verified
                     ? 'bg-state-success/10 text-state-success'
                     : 'bg-field-readonly text-black/50'
               }`}
            >
               {verified ? '인증 완료' : '미인증'}
            </span>
         )}
      </div>
   );
}

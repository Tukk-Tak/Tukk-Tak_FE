import { useEffect, useState } from 'react';
import { getSubscription } from '../api/getSubscription';

// 이번 달에 남은 AI 초안 생성 횟수. 아직 모르거나 불러오지 못하면 null이라서, 쓰는 쪽은 횟수를 숨긴다.
// 사용량이 바뀔 수 있어 저장해 두지 않고, 화면에 들어올 때마다 새로 불러온다.
// enabled가 false인 동안에는 요청하지 않는다. (로그인 확인 전에 부르면 안 되는 화면용)
export function useRemainingAi(enabled = true): number | null {
   const [remaining, setRemaining] = useState<number | null>(null);

   useEffect(() => {
      if (!enabled) return;
      // 화면을 떠나거나 조건이 바뀌면 진행 중인 요청을 끊는다. (끊긴 요청의 결과와 오류는 쓰지 않는다.)
      const controller = new AbortController();

      getSubscription(controller.signal)
         .then(({ limits, usage }) => {
            if (!controller.signal.aborted)
               setRemaining(Math.max(0, limits.aiUsageLimit - usage.aiUsed));
         })
         .catch(() => {
            // 횟수는 안내일 뿐이라 실패해도 화면을 막지 않는다.
            if (!controller.signal.aborted) setRemaining(null);
         });

      return () => {
         controller.abort();
      };
   }, [enabled]);

   return remaining;
}

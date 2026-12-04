import { apiFetch } from '@/shared/lib/apiClient';
import { getAccessToken } from '@/shared/lib/authToken';
import { parseIsoDate } from '@/shared/lib/date';
import { FREE_PLAN, type CurrentPlan } from '../types';

// 구독 조회 응답(data) 중 지금 쓰는 것. 대기 중인 이용권(queued)과 사용량(limits·usage)은 마이페이지에서 쓸 때 추가한다.
interface SubscriptionData {
   current?: { planName?: unknown; endDate?: unknown; unlimited?: unknown } | null;
}

// 구독 조회 GET /subscriptions/me
// 로그인 토큰이 없으면 요청하지 않고 FREE이다. (비로그인에게는 구독이 없다.)
// 실패하거나 응답을 읽을 수 없으면 ApiError 등을 던진다. 그때 어떻게 볼지(FREE)는 planStore가 정한다.
export async function getMyPlan(): Promise<CurrentPlan> {
   if (!getAccessToken()) return FREE_PLAN;

   const data = await apiFetch<SubscriptionData | null>('/subscriptions/me');
   const tier = data?.current?.planName;
   if (tier === 'FREE') return FREE_PLAN;
   if (tier !== 'BASIC' && tier !== 'PREMIUM') throw new Error('unknown plan');

   const endDate = data?.current?.endDate;
   return {
      tier,
      expiresAt: typeof endDate === 'string' && parseIsoDate(endDate) ? endDate : null,
   };
}

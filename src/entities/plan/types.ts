import type { PlanName } from '@/shared/config/plans';

export interface CurrentPlan {
   tier: PlanName;
   // 이용 만료일(YYYY-MM-DD). 이 날까지 이용할 수 있다. FREE는 만료가 없어 null이다.
   expiresAt: string | null;
}

export const FREE_PLAN: CurrentPlan = { tier: 'FREE', expiresAt: null };

// 결제해 두었지만 아직 시작하지 않은 이용권
export interface QueuedPlan {
   planName: PlanName;
   startDate: string;
   endDate: string;
   // 더 높은 플랜을 쓰는 동안 멈춰 둔 이용권인지
   paused: boolean;
}

// 구독 정보 전체. 마이페이지에서 현재 플랜과 사용 현황을 보여 줄 때 쓴다.
export interface Subscription {
   current: {
      planName: PlanName;
      startDate: string | null;
      endDate: string | null;
      // 만료가 없는 이용(FREE 등)인지
      unlimited: boolean;
   };
   queued: QueuedPlan[];
   limits: { aiUsageLimit: number; publishLimit: number; saveLimit: number };
   usage: { aiUsed: number; publishedCount: number; savedCount: number };
}

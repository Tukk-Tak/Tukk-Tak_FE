import type { PlanName } from '@/shared/config/plans';
import type { StatusBadgeTone } from '@/shared/ui/StatusBadge';
import type { AdminMember, BusinessStatus } from '../types';

export const BUSINESS_STATUS_BADGE: Record<
   BusinessStatus,
   { label: string; tone: StatusBadgeTone }
> = {
   NONE: { label: '없음', tone: 'gray' },
   APPROVED: { label: '승인', tone: 'green' },
   REJECTED: { label: '반려', tone: 'red' },
   ERROR: { label: '오류', tone: 'red-outline' },
};

export const PLAN_BADGE_TONE: Record<PlanName, StatusBadgeTone> = {
   FREE: 'gray',
   BASIC: 'orange',
   PREMIUM: 'orange-outline',
};

export const AUTH_PROVIDER_LABEL: Record<NonNullable<AdminMember['authProvider']>, string> = {
   LOCAL: '이메일',
   GOOGLE: '구글',
};

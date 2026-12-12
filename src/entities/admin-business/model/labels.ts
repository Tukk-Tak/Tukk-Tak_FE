import type { StatusBadgeTone } from '@/shared/ui/StatusBadge';
import type { VerificationFailReason, VerificationStatus } from '../types';

export const VERIFICATION_STATUS_BADGE: Record<
   VerificationStatus,
   { label: string; tone: StatusBadgeTone }
> = {
   APPROVED: { label: '승인', tone: 'green' },
   REJECTED: { label: '반려', tone: 'red' },
   ERROR: { label: '오류', tone: 'gray' },
};

export const VERIFICATION_FAIL_REASON_LABEL: Record<VerificationFailReason, string> = {
   MISMATCH: '불일치',
   CLOSED: '폐업',
   API_ERROR: '국세청 장애',
};

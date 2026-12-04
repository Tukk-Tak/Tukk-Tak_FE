import type { StatusBadgeTone } from '@/shared/ui/StatusBadge';
import type { AdminPayment, PaymentStatus } from '../types';

export const PAYMENT_STATUS_BADGE: Record<PaymentStatus, { label: string; tone: StatusBadgeTone }> =
   {
      COMPLETED: { label: '결제 완료', tone: 'green' },
      FAILED: { label: '결제 실패', tone: 'red' },
   };

export const PAYMENT_METHOD_LABEL: Record<AdminPayment['method'], string> = {
   TOSS: '토스',
   KAKAOPAY: '카카오페이',
};

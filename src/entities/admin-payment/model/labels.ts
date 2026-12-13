import type { StatusBadgeTone } from '@/shared/ui/StatusBadge';
import type { PaymentMethod, PaymentStatus } from '../types';

export const PAYMENT_STATUS_BADGE: Record<PaymentStatus, { label: string; tone: StatusBadgeTone }> =
   {
      PAID: { label: '결제 완료', tone: 'green' },
      FAILED: { label: '결제 실패', tone: 'red' },
      CANCELED: { label: '결제 취소', tone: 'red' },
   };

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
   TOSS: '토스',
   KAKAOPAY: '카카오페이',
};

import { PAYMENT_STATUS_BADGE, type PaymentStatus } from '@/entities/admin-payment';
import { StatusBadge } from '@/shared/ui/StatusBadge';

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
   const { label, tone } = PAYMENT_STATUS_BADGE[status];
   return <StatusBadge tone={tone}>{label}</StatusBadge>;
}

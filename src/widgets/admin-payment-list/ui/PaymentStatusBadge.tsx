import { PAYMENT_STATUS_BADGE, type PaymentStatus } from '@/entities/admin-payment';
import { StatusBadge } from '@/shared/ui/StatusBadge';

// 서버가 낯선 상태를 주면(null) 배지 대신 "-"를 보여 준다.
export function PaymentStatusBadge({ status }: { status: PaymentStatus | null }) {
   if (!status) return <>-</>;
   const { label, tone } = PAYMENT_STATUS_BADGE[status];
   return <StatusBadge tone={tone}>{label}</StatusBadge>;
}

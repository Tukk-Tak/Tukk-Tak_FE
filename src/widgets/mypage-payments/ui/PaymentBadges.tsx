import { getPaymentStatusBadge } from '@/entities/payment';
import { StatusBadge } from '@/shared/ui/StatusBadge';

export function MonthsBadge({ months }: { months: number }) {
   return <StatusBadge tone="orange">{months}개월</StatusBadge>;
}

export function PaymentStatus({ status }: { status: string }) {
   const { label, tone } = getPaymentStatusBadge(status);
   return <StatusBadge tone={tone}>{label}</StatusBadge>;
}

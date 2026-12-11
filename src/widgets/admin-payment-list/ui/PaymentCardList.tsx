import { PAYMENT_METHOD_LABEL, type AdminPayment } from '@/entities/admin-payment';
import { formatWon } from '@/shared/lib/formatWon';
import { formatPaidAt } from '../model/formatPaidAt';
import { PaymentStatusBadge } from './PaymentStatusBadge';

// 좁은 화면의 결제 카드 목록. 표와 같은 정보를 담는다.
export function PaymentCardList({ payments }: { payments: AdminPayment[] }) {
   return (
      <ul className="space-y-3">
         {payments.map((payment) => (
            <li
               key={payment.orderId}
               className="border-brand-line rounded-2xl border bg-white px-5 py-4"
            >
               <div className="flex items-center justify-between gap-3">
                  <p className="text-brand-brown min-w-0 truncate text-sm font-bold">
                     {payment.memberNickname}
                  </p>
                  <PaymentStatusBadge status={payment.status} />
               </div>
               <p className="mt-1 text-[15px] font-bold text-black/80">
                  {formatWon(payment.amount)}
               </p>
               <p className="mt-1 text-xs text-black/40">
                  {payment.plan ?? '-'} ·{' '}
                  {payment.method ? PAYMENT_METHOD_LABEL[payment.method] : '-'} ·{' '}
                  {formatPaidAt(payment.paidAt)}
               </p>
            </li>
         ))}
      </ul>
   );
}

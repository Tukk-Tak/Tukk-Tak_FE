import { getPaymentMethodLabel, type PaymentRecord } from '@/entities/payment';
import { formatWon } from '@/shared/lib/formatWon';
import { formatPaidAt, formatShortRange } from '../model/format';
import { MonthsBadge, PaymentStatus } from './PaymentBadges';

// 좁은 화면의 결제 카드 목록. 표와 같은 정보를 담는다.
export function PaymentCardList({ payments }: { payments: PaymentRecord[] }) {
   return (
      <ul className="space-y-3">
         {payments.map((payment) => (
            <li
               key={payment.orderId}
               className="border-brand-line rounded-2xl border bg-white px-5 py-4"
            >
               <div className="flex items-center justify-between gap-3">
                  <p className="text-brand-brown flex items-center gap-2 text-sm font-bold">
                     {payment.planName}
                     <MonthsBadge months={payment.months} />
                  </p>
                  <PaymentStatus status={payment.status} />
               </div>
               <p className="mt-2 text-[15px] font-bold text-black/80">
                  {formatWon(payment.amount)}
               </p>
               <p className="mt-1 text-xs text-black/40">
                  {formatShortRange(payment.startDate, payment.endDate)}
               </p>
               <p className="mt-1 text-xs text-black/40">
                  {getPaymentMethodLabel(payment.method)} · {formatPaidAt(payment.paidAt)}
               </p>
            </li>
         ))}
      </ul>
   );
}

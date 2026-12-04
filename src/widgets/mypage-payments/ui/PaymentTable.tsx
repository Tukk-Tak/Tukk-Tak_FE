import { getPaymentMethodLabel, type PaymentRecord } from '@/entities/payment';
import { formatWon } from '@/shared/lib/formatWon';
import { DataTable, type DataTableColumn } from '@/shared/ui/DataTable';
import { formatPaidAt, formatShortRange } from '../model/format';
import { MonthsBadge, PaymentStatus } from './PaymentBadges';

const COLUMNS: DataTableColumn<PaymentRecord>[] = [
   { header: '결제 일시', width: 'w-[21%]', cell: (payment) => formatPaidAt(payment.paidAt) },
   {
      header: '플랜',
      width: 'w-[12%]',
      cell: (payment) => payment.planName,
      className: 'font-bold',
   },
   {
      header: '이용 기간',
      width: 'w-[24%]',
      cell: (payment) => (
         <>
            <MonthsBadge months={payment.months} />
            <span className="mt-1 block text-xs text-black/40">
               {formatShortRange(payment.startDate, payment.endDate)}
            </span>
         </>
      ),
   },
   { header: '결제 금액', width: 'w-[15%]', cell: (payment) => formatWon(payment.amount) },
   {
      header: '결제 수단',
      width: 'w-[15%]',
      cell: (payment) => getPaymentMethodLabel(payment.method),
   },
   {
      header: '상태',
      width: 'w-[13%]',
      cell: (payment) => <PaymentStatus status={payment.status} />,
   },
];

// 넓은 화면의 결제 내역 표
export function PaymentTable({ payments }: { payments: PaymentRecord[] }) {
   return <DataTable columns={COLUMNS} rows={payments} rowKey={(payment) => payment.orderId} />;
}

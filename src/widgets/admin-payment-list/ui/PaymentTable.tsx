import { PAYMENT_METHOD_LABEL, type AdminPayment } from '@/entities/admin-payment';
import { formatWon } from '@/shared/lib/formatWon';
import { DataTable, type DataTableColumn } from '@/shared/ui/DataTable';
import { formatPaidAt } from '../model/formatPaidAt';
import { PaymentStatusBadge } from './PaymentStatusBadge';

const COLUMNS: DataTableColumn<AdminPayment>[] = [
   {
      header: '결제 일시',
      width: 'w-[18%]',
      cell: (payment) => formatPaidAt(payment.paidAt),
      align: 'left',
   },
   {
      header: '회원',
      width: 'w-[18%]',
      cell: (payment) => payment.memberNickname,
      title: (payment) => payment.memberNickname,
      className: 'text-brand-brown font-bold',
   },
   { header: '플랜', width: 'w-[15%]', cell: (payment) => payment.plan ?? '-' },
   {
      header: '결제 금액',
      width: 'w-[15%]',
      cell: (payment) => formatWon(payment.amount),
      className: 'font-bold',
   },
   {
      header: '결제 수단',
      width: 'w-[13%]',
      cell: (payment) => (payment.method ? PAYMENT_METHOD_LABEL[payment.method] : '-'),
   },
   {
      header: '상태',
      width: 'w-[17%]',
      cell: (payment) => <PaymentStatusBadge status={payment.status} />,
   },
];

// 넓은 화면의 결제 표. 결제 일시만 왼쪽 정렬이고 나머지 열은 가운데 정렬이다.
export function PaymentTable({ payments }: { payments: AdminPayment[] }) {
   return (
      <DataTable
         columns={COLUMNS}
         rows={payments}
         rowKey={(payment) => payment.orderId}
         align="center"
      />
   );
}

import type { BusinessVerification } from '@/entities/admin-business';
import { DataTable, type DataTableColumn } from '@/shared/ui/DataTable';
import { formatFailReason, formatMember, formatVerifiedAt } from '../model/formatVerification';
import { BusinessStatusBadge } from './BusinessStatusBadge';

const COLUMNS: DataTableColumn<BusinessVerification>[] = [
   {
      header: '확인 일시',
      width: 'w-[19%]',
      cell: (item) => formatVerifiedAt(item.verifiedAt),
   },
   {
      header: '회원',
      width: 'w-[20%]',
      cell: formatMember,
      title: formatMember,
      className: 'text-brand-brown font-bold',
   },
   { header: '사업자 등록번호', width: 'w-[18%]', cell: (item) => item.businessNumber || '-' },
   {
      header: '대표자명',
      width: 'w-[10%]',
      cell: (item) => item.ceoName || '-',
      title: (item) => item.ceoName,
   },
   {
      header: '결과',
      width: 'w-[15%]',
      cell: (item) => <BusinessStatusBadge status={item.status} />,
   },
   { header: '사유', width: 'w-[18%]', cell: formatFailReason, align: 'left' },
];

// 넓은 화면의 인증 내역 표. 사유만 왼쪽 정렬이고 나머지는 가운데 정렬이다.
export function BusinessTable({ items }: { items: BusinessVerification[] }) {
   return (
      <DataTable
         columns={COLUMNS}
         rows={items}
         rowKey={(item) => `${item.status}-${item.id}`}
         align="center"
      />
   );
}

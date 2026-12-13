import { AUTH_PROVIDER_LABEL, type AdminMember } from '@/entities/admin-member';
import { DataTable, type DataTableColumn } from '@/shared/ui/DataTable';
import { formatJoinedAt } from '../model/formatJoinedAt';
import { BusinessBadge, PlanBadge } from './MemberBadges';

const COLUMNS: DataTableColumn<AdminMember>[] = [
   {
      header: '닉네임/사업장명',
      width: 'w-[16%]',
      cell: (member) => member.nickname,
      title: (member) => member.nickname,
      className: 'text-brand-brown font-bold',
   },
   {
      header: '이름',
      width: 'w-[10%]',
      cell: (member) => member.name,
      title: (member) => member.name,
   },
   {
      header: '이메일',
      width: 'w-[27%]',
      cell: (member) => member.email,
      title: (member) => member.email,
   },
   {
      header: '가입 방식',
      width: 'w-[11%]',
      cell: (member) => (member.authProvider ? AUTH_PROVIDER_LABEL[member.authProvider] : '-'),
   },
   { header: '가입일', width: 'w-[12%]', cell: (member) => formatJoinedAt(member.joinedAt) },
   { header: '플랜', width: 'w-[13%]', cell: (member) => <PlanBadge member={member} /> },
   { header: '사업자 인증', width: 'w-[11%]', cell: (member) => <BusinessBadge member={member} /> },
];

// 넓은 화면의 회원 표. 회원 목록은 가운데 정렬이다.
export function MemberTable({ members }: { members: AdminMember[] }) {
   return (
      <DataTable columns={COLUMNS} rows={members} rowKey={(member) => member.id} align="center" />
   );
}

import { AUTH_PROVIDER_LABEL, type AdminMember } from '@/entities/admin-member';
import { formatJoinedAt } from '../model/formatJoinedAt';
import { BusinessBadge, PlanBadge } from './MemberBadges';

// 열 이름과 너비. 너비의 합은 100%이다.
const COLUMNS = [
   { label: '닉네임/사업장명', width: 'w-[16%]' },
   { label: '이름', width: 'w-[10%]' },
   { label: '이메일', width: 'w-[27%]' },
   { label: '가입 방식', width: 'w-[11%]' },
   { label: '가입일', width: 'w-[12%]' },
   { label: '플랜', width: 'w-[13%]' },
   { label: '사업자 인증', width: 'w-[11%]' },
];

const CELL = 'truncate px-2.5 py-3.5 text-center';

// 넓은 화면의 회원 표.
export function MemberTable({ members }: { members: AdminMember[] }) {
   return (
      <div className="border-brand-line overflow-hidden rounded-2xl border bg-white">
         <table className="w-full table-fixed text-left text-[13px]">
            <thead className="bg-[#F7F0E8] text-xs text-[#79716B]">
               <tr>
                  {COLUMNS.map(({ label, width }) => (
                     <th
                        key={label}
                        scope="col"
                        className={`${width} px-2.5 py-3.5 text-center font-bold`}
                     >
                        {label}
                     </th>
                  ))}
               </tr>
            </thead>
            <tbody className="text-[#57534D]">
               {members.map((member) => (
                  <tr key={member.id} className="border-brand-line border-t">
                     <td className={`${CELL} text-brand-brown font-bold`} title={member.nickname}>
                        {member.nickname}
                     </td>
                     <td className={CELL} title={member.name}>
                        {member.name}
                     </td>
                     <td className={CELL} title={member.email}>
                        {member.email}
                     </td>
                     <td className={CELL}>{AUTH_PROVIDER_LABEL[member.authProvider]}</td>
                     <td className={CELL}>{formatJoinedAt(member.joinedAt)}</td>
                     <td className="px-2.5 py-3.5 text-center">
                        <PlanBadge member={member} />
                     </td>
                     <td className="px-2.5 py-3.5 text-center">
                        <BusinessBadge member={member} />
                     </td>
                  </tr>
               ))}
            </tbody>
         </table>
      </div>
   );
}

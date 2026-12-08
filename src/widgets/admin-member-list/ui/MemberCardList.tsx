import { AUTH_PROVIDER_LABEL, type AdminMember } from '@/entities/admin-member';
import { formatJoinedAt } from '../model/formatJoinedAt';
import { BusinessBadge, PlanBadge } from './MemberBadges';

// 좁은 화면의 회원 카드 목록. 표와 같은 정보를 담는다.
export function MemberCardList({ members }: { members: AdminMember[] }) {
   return (
      <ul className="space-y-3">
         {members.map((member) => (
            <li key={member.id} className="border-brand-line rounded-2xl border bg-white px-5 py-4">
               <p className="text-brand-brown truncate text-sm font-bold">
                  {member.nickname}
                  <span className="ml-2 font-normal text-black/50">{member.name}</span>
               </p>
               <p className="mt-1 text-[13px] break-all text-black/70">{member.email}</p>
               <p className="mt-0.5 text-xs text-black/40">
                  {member.authProvider ? AUTH_PROVIDER_LABEL[member.authProvider] : '-'} 가입 ·{' '}
                  {formatJoinedAt(member.joinedAt)}
               </p>
               <dl className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-black/40">
                  <div className="flex items-center gap-1.5">
                     <dt>플랜</dt>
                     <dd>
                        <PlanBadge member={member} />
                     </dd>
                  </div>
                  <div className="flex items-center gap-1.5">
                     <dt>사업자 인증</dt>
                     <dd>
                        <BusinessBadge member={member} />
                     </dd>
                  </div>
               </dl>
            </li>
         ))}
      </ul>
   );
}

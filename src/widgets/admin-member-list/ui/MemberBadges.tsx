import { TriangleAlert } from 'lucide-react';
import { BUSINESS_STATUS_BADGE, PLAN_BADGE_TONE, type AdminMember } from '@/entities/admin-member';
import { StatusBadge } from '@/shared/ui/StatusBadge';

// 탈퇴 회원은 플랜 대신 "탈퇴 회원"으로 보여 준다.
export function PlanBadge({ member }: { member: AdminMember }) {
   if (member.withdrawn) return <StatusBadge tone="gray">탈퇴 회원</StatusBadge>;
   if (!member.plan) return '-';
   return <StatusBadge tone={PLAN_BADGE_TONE[member.plan]}>{member.plan}</StatusBadge>;
}

export function BusinessBadge({ member }: { member: AdminMember }) {
   if (!member.businessStatus) return '-';
   const { label, tone } = BUSINESS_STATUS_BADGE[member.businessStatus];
   return (
      <StatusBadge tone={tone}>
         {member.businessStatus === 'ERROR' && <TriangleAlert className="size-3" aria-hidden />}
         {label}
      </StatusBadge>
   );
}

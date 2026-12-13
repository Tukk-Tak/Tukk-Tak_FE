import { VERIFICATION_STATUS_BADGE, type VerificationStatus } from '@/entities/admin-business';
import { StatusBadge } from '@/shared/ui/StatusBadge';

// 서버가 낯선 상태를 주면(null) 배지 대신 "-"를 보여 준다. 오류는 색 말고도 구분되게 "!"를 붙인다.
export function BusinessStatusBadge({ status }: { status: VerificationStatus | null }) {
   if (!status) return <>-</>;
   const { label, tone } = VERIFICATION_STATUS_BADGE[status];
   return (
      <StatusBadge tone={tone}>
         {status === 'ERROR' && <span aria-hidden>!</span>}
         {label}
      </StatusBadge>
   );
}

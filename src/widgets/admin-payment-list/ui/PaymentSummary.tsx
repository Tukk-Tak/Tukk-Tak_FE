import type { AdminPaymentSummary } from '@/entities/admin-payment';
import { formatWon } from '@/shared/lib/formatWon';
import { StatCard } from '@/shared/ui/StatCard';

// 누적 총 매출과 이번 달 매출. 영역이 576px 이상이면 나란히, 아니면 세로로 놓는다.
export function PaymentSummary({ summary }: { summary: AdminPaymentSummary }) {
   return (
      <div className="@container">
         <div className="grid gap-4 @xl:grid-cols-2">
            <StatCard label="누적 총 매출" value={formatWon(summary.totalRevenue)} />
            <StatCard
               label="이번 달 매출"
               value={formatWon(summary.monthRevenue)}
               description={`${summary.month.replace('-', '.')} 기준`}
            />
         </div>
      </div>
   );
}

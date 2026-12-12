'use client';

import { useAdminPaymentSummary } from '@/entities/admin-payment';
import { formatWon } from '@/shared/lib/formatWon';
import { LoadError } from '@/shared/ui/LoadError';
import { StatCard } from '@/shared/ui/StatCard';

// 누적 총 매출과 이번 달 매출. 영역이 576px 이상이면 나란히, 아니면 세로로 놓는다.
export function PaymentSummary() {
   const result = useAdminPaymentSummary();

   if (result.status === 'error') {
      return <LoadError message={result.message} onRetry={result.retry} />;
   }

   return (
      <div className="@container">
         {result.status === 'success' ? (
            <div className="grid gap-4 @xl:grid-cols-2">
               <StatCard label="누적 총 매출" value={formatWon(result.summary.totalRevenue)} />
               <StatCard
                  label="이번 달 매출"
                  value={formatWon(result.summary.monthRevenue)}
                  description={`${result.summary.month.replace('-', '.')} 기준`}
               />
            </div>
         ) : (
            <div aria-hidden className="grid animate-pulse gap-4 @xl:grid-cols-2">
               {[0, 1].map((index) => (
                  <div key={index} className="h-[114px] rounded-2xl bg-black/5 sm:h-[122px]" />
               ))}
            </div>
         )}
      </div>
   );
}

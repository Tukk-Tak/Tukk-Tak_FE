import type { AdminSummary } from '@/entities/admin-stats';
import { StatCard } from '@/shared/ui/StatCard';

function formatCountWithUnit(value: number, unit: string): string {
   return `${value.toLocaleString('ko-KR')}${unit}`;
}

// 총 가입자 수, 저장된 초안 수, 배포 사이트 수. 이번 달 늘어난 수를 함께 보여 준다.
// 카드 3개가 들어갈 만큼 폭이 넓을 때만(컨테이너 576px 이상) 가로로 나란히 놓고, 아니면 세로로 쌓는다.
// 화면 폭이 아니라 이 영역의 폭을 보는 이유: 사이드바가 있는 md 구간은 화면은 넓어도 본문이 좁다.
export function StatCards({ summary }: { summary: AdminSummary }) {
   const cards = [
      {
         label: '총 가입자 수',
         total: summary.totalMembers,
         monthly: summary.newMembersThisMonth,
         unit: '명',
      },
      {
         label: '저장된 초안 수',
         total: summary.totalDrafts,
         monthly: summary.newDraftsThisMonth,
         unit: '개',
      },
      {
         label: '배포 사이트 수',
         total: summary.totalSites,
         monthly: summary.newSitesThisMonth,
         unit: '개',
      },
   ];

   return (
      <div className="@container">
         <div className="grid gap-4 @xl:grid-cols-3">
            {cards.map(({ label, total, monthly, unit }) => (
               <StatCard
                  key={label}
                  label={label}
                  value={formatCountWithUnit(total, unit)}
                  description={`이번 달 +${formatCountWithUnit(monthly, unit)}`}
               />
            ))}
         </div>
      </div>
   );
}

'use client';

import { useAdminSummary } from '@/entities/admin-stats';
import { formatDotDate, parseIsoDate } from '@/shared/lib/date';
import { LoadError } from '@/shared/ui/LoadError';
import { StatCard } from '@/shared/ui/StatCard';

function formatCountWithUnit(value: number, unit: string): string {
   return `${value.toLocaleString('ko-KR')}${unit}`;
}

// 총 가입자 수, 저장된 초안 수, 배포 사이트 수. 이번 달 늘어난 수를 함께 보여 준다.
// 카드 3개가 들어갈 만큼 폭이 넓을 때만(컨테이너 576px 이상) 가로로 나란히 놓고, 아니면 세로로 쌓는다.
// 화면 폭이 아니라 이 영역의 폭을 보는 이유: 사이드바가 있는 md 구간은 화면은 넓어도 본문이 좁다.
export function StatCards() {
   const result = useAdminSummary();

   if (result.status === 'error') {
      return <LoadError message={result.message} onRetry={result.retry} />;
   }

   const summary = result.status === 'success' ? result.summary : null;
   const baseDate = summary ? parseIsoDate(summary.baseDate) : null;
   const cards = summary
      ? [
           {
              label: '총 가입자 수',
              total: summary.totalMembers,
              monthly: summary.newMembersThisMonth,
              unit: '명',
           },
           {
              label: '저장된 초안 수',
              total: summary.totalSites,
              monthly: summary.newSitesThisMonth,
              unit: '개',
           },
           {
              label: '배포 사이트 수',
              total: summary.publishedSites,
              monthly: summary.newPublishedSitesThisMonth,
              unit: '개',
           },
        ]
      : null;

   return (
      <div className="@container">
         {baseDate && <p className="mb-4 text-sm text-[#A6A09B]">{formatDotDate(baseDate)} 기준</p>}
         {cards ? (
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
         ) : (
            <div aria-hidden className="grid animate-pulse gap-4 @xl:grid-cols-3">
               {[0, 1, 2].map((index) => (
                  <div key={index} className="h-[138px] rounded-2xl bg-black/5 sm:h-[146px]" />
               ))}
            </div>
         )}
      </div>
   );
}

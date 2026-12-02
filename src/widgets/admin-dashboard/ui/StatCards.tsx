import type { AdminSummary } from '@/entities/admin-stats';

function StatCard({
   label,
   value,
   unit,
   monthly,
}: {
   label: string;
   value: number;
   unit: string;
   monthly: number;
}) {
   return (
      <div className="border-brand-line rounded-2xl border bg-white px-6 py-6">
         <p className="text-xs font-bold text-[#79716B]">{label}</p>
         <p className="mt-3 text-3xl font-extrabold text-black sm:text-4xl">
            {value.toLocaleString('ko-KR')}
            {unit}
         </p>
         <p className="mt-2 text-xs text-black/40">
            이번 달 +{monthly.toLocaleString('ko-KR')}
            {unit}
         </p>
      </div>
   );
}

// 총 가입자 수, 저장된 초안 수, 배포 사이트 수. 이번 달 늘어난 수를 함께 보여 준다.
// 카드 3개가 들어갈 만큼 폭이 넓을 때만(컨테이너 576px 이상) 가로로 나란히 놓고, 아니면 세로로 쌓는다.
// 화면 폭이 아니라 이 영역의 폭을 보는 이유: 사이드바가 있는 md 구간은 화면은 넓어도 본문이 좁다.
export function StatCards({ summary }: { summary: AdminSummary }) {
   return (
      <div className="@container">
         <div className="grid gap-4 @xl:grid-cols-3">
            <StatCard
               label="총 가입자 수"
               value={summary.totalMembers}
               unit="명"
               monthly={summary.newMembersThisMonth}
            />
            <StatCard
               label="저장된 초안 수"
               value={summary.totalDrafts}
               unit="개"
               monthly={summary.newDraftsThisMonth}
            />
            <StatCard
               label="배포 사이트 수"
               value={summary.totalSites}
               unit="개"
               monthly={summary.newSitesThisMonth}
            />
         </div>
      </div>
   );
}

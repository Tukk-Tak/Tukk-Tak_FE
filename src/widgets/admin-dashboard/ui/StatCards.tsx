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
      <div className="border-brand-line rounded-2xl border bg-white px-6 py-6 sm:px-8">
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

// 총 가입자 수와 사이트 생성 수. 이번 달 늘어난 수를 함께 보여 준다.
export function StatCards({ summary }: { summary: AdminSummary }) {
   return (
      <div className="grid gap-4 sm:grid-cols-2">
         <StatCard
            label="총 가입자 수"
            value={summary.totalMembers}
            unit="명"
            monthly={summary.newMembersThisMonth}
         />
         <StatCard
            label="사이트 생성 수"
            value={summary.totalSites}
            unit="개"
            monthly={summary.newSitesThisMonth}
         />
      </div>
   );
}

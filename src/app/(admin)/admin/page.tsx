import { getAdminSummary } from '@/entities/admin-stats';
import { formatDotDate, getTodayKst, parseIsoDate } from '@/shared/lib/date';
import { AiUsageChart, StatCards } from '@/widgets/admin-dashboard';

interface AdminDashboardPageProps {
   searchParams: Promise<{ mock?: string }>;
}

export default async function AdminDashboardPage({ searchParams }: AdminDashboardPageProps) {
   const { mock } = await searchParams; // mock 전용. 실제 API 연동 때 없앤다.
   const summary = await getAdminSummary(getTodayKst());
   const asOf = parseIsoDate(summary.asOf);

   return (
      <div>
         <h1 className="text-2xl font-bold text-black md:text-3xl">서비스 이용 통계</h1>
         {asOf && <p className="mt-2 text-sm text-[#A6A09B]">{formatDotDate(asOf)} 기준</p>}
         <div className="mt-8">
            <StatCards summary={summary} />
            <AiUsageChart mock={mock} />
         </div>
      </div>
   );
}

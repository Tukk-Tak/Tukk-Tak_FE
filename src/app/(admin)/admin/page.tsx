import { AiUsageChart, StatCards } from '@/widgets/admin-dashboard';

export default function AdminDashboardPage() {
   return (
      <div>
         <h1 className="text-2xl font-bold text-black md:text-3xl">서비스 이용 통계</h1>
         <div className="mt-8">
            <StatCards />
            <AiUsageChart />
         </div>
      </div>
   );
}

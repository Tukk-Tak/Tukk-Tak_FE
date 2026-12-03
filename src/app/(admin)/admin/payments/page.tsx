import { getAdminPaymentSummary } from '@/entities/admin-payment';
import { getTodayKst } from '@/shared/lib/date';
import { PaymentList, PaymentSummary } from '@/widgets/admin-payment-list';

interface AdminPaymentsPageProps {
   searchParams: Promise<{ mock?: string }>;
}

export default async function AdminPaymentsPage({ searchParams }: AdminPaymentsPageProps) {
   const { mock } = await searchParams; // mock 전용. 실제 API 연동 때 없앤다.
   const summary = getAdminPaymentSummary(getTodayKst(), mock);

   return (
      <div>
         <h1 className="text-2xl font-bold text-black md:text-3xl">결제 관리</h1>
         <p className="mt-2 text-sm text-black/40">결제 내역과 매출을 확인해요</p>
         <div className="mt-6">
            <PaymentSummary summary={summary} />
         </div>
         <div className="mt-4">
            <PaymentList mock={mock} />
         </div>
      </div>
   );
}

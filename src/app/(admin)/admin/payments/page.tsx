import { PaymentList, PaymentSummary } from '@/widgets/admin-payment-list';

export default function AdminPaymentsPage() {
   return (
      <div>
         <h1 className="text-2xl font-bold text-black md:text-3xl">결제 관리</h1>
         <p className="mt-2 text-sm text-[#A6A09B]">결제 내역과 매출을 확인해요</p>
         <div className="mt-5">
            <PaymentSummary />
         </div>
         <div className="mt-3">
            <PaymentList />
         </div>
      </div>
   );
}

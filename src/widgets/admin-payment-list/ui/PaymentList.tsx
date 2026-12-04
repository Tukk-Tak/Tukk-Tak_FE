'use client';

import { useState } from 'react';
import { getAdminPayments } from '@/entities/admin-payment';
import { getTodayKst } from '@/shared/lib/date';
import { Pagination } from '@/shared/ui/Pagination';
import { PaymentCardList } from './PaymentCardList';
import { PaymentTable } from './PaymentTable';

const PAGE_SIZE = 7;

// 결제 목록: 표(영역 768px 이상)/카드(좁을 때)와 페이지 이동.
export function PaymentList({ mock }: { mock?: string }) {
   const [today] = useState(getTodayKst);
   const [page, setPage] = useState(1);

   const { items, totalCount } = getAdminPayments({ page, size: PAGE_SIZE, today, mock });

   return (
      <div className="@container">
         {totalCount === 0 ? (
            <div className="border-brand-line rounded-2xl border border-dashed px-6 py-16 text-center">
               <p className="text-sm font-bold text-black">아직 결제 내역이 없어요</p>
            </div>
         ) : (
            <>
               <div className="hidden @3xl:block">
                  <PaymentTable payments={items} />
               </div>
               <div className="@3xl:hidden">
                  <PaymentCardList payments={items} />
               </div>
            </>
         )}

         <Pagination
            page={page}
            totalPages={Math.ceil(totalCount / PAGE_SIZE)}
            onChange={setPage}
            className="mt-6"
         />
      </div>
   );
}

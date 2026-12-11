'use client';

import { useState } from 'react';
import { useAdminPayments } from '@/entities/admin-payment';
import { LoadError } from '@/shared/ui/LoadError';
import { Pagination } from '@/shared/ui/Pagination';
import { PaymentCardList } from './PaymentCardList';
import { PaymentTable } from './PaymentTable';

const PAGE_SIZE = 7;

// 결제 목록: 표(영역 768px 이상)/카드(좁을 때)와 페이지 이동.
export function PaymentList() {
   const [page, setPage] = useState(1);
   const list = useAdminPayments(page, PAGE_SIZE);

   // 목록이 줄어 지금 페이지가 없어졌으면 마지막 페이지로 옮긴다.
   if (list.status === 'success' && list.totalPages > 0 && page > list.totalPages) {
      setPage(list.totalPages);
   }

   if (list.status === 'loading') {
      return (
         <div role="status">
            <span className="sr-only">결제 내역을 불러오는 중이에요</span>
            <div aria-hidden className="animate-pulse space-y-2">
               {[0, 1, 2].map((row) => (
                  <div key={row} className="bg-field-readonly h-16 rounded-xl" />
               ))}
            </div>
         </div>
      );
   }
   if (list.status === 'error') return <LoadError message={list.message} onRetry={list.retry} />;

   return (
      <div className="@container">
         {list.totalCount === 0 ? (
            <div className="border-brand-line rounded-2xl border border-dashed px-6 py-16 text-center">
               <p className="text-sm font-bold text-black">아직 결제 내역이 없어요</p>
            </div>
         ) : (
            <>
               <div className="hidden @3xl:block">
                  <PaymentTable payments={list.items} />
               </div>
               <div className="@3xl:hidden">
                  <PaymentCardList payments={list.items} />
               </div>
               <Pagination
                  page={page}
                  totalPages={list.totalPages}
                  onChange={setPage}
                  className="mt-6"
               />
            </>
         )}
      </div>
   );
}

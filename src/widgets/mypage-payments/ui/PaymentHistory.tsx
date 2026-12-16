'use client';

import { useEffect, useRef } from 'react';
import { usePayments } from '@/entities/payment';
import { usePageParam } from '@/shared/lib/usePageParam';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { Pagination } from '@/shared/ui/Pagination';
import { scrollAreaToTop } from '@/shared/ui/ScrollArea';
import { LoadError } from '@/shared/ui/LoadError';
import { PaymentCardList } from './PaymentCardList';
import { TableSkeleton } from './PaymentSkeletons';
import { PaymentTable } from './PaymentTable';

const PAGE_SIZE = 10;

// 결제 내역: 표(영역이 넓을 때)/카드(좁을 때)와 페이지 이동.
// showPricingLink: 내역이 없을 때 요금제로 가는 버튼을 보여 줄지 (FREE 회원)
export function PaymentHistory({ showPricingLink }: { showPricingLink: boolean }) {
   const rootRef = useRef<HTMLElement>(null);
   const { page, goToPage, syncPage } = usePageParam();
   const list = usePayments(page, PAGE_SIZE);

   // 주소의 page를 직접 고쳐 마지막 페이지를 넘었다면 마지막 페이지로 옮긴다.
   const lastPage = list.status === 'success' && list.totalPages > 0 ? list.totalPages : null;
   const outOfRange = lastPage !== null && page > lastPage;
   useEffect(() => {
      if (outOfRange && lastPage !== null) syncPage(lastPage);
   }, [outOfRange, lastPage, syncPage]);

   const handlePageChange = (next: number) => {
      goToPage(next);
      scrollAreaToTop(rootRef.current);
   };

   const renderList = () => {
      if (list.status === 'loading' || outOfRange) return <TableSkeleton />;
      if (list.status === 'error') return <LoadError message={list.message} onRetry={list.retry} />;
      if (list.totalCount === 0) {
         return (
            <div className="border-brand-line flex flex-col items-center rounded-2xl border border-dashed px-6 py-16 text-center">
               <p className="text-sm font-bold text-black">아직 결제 내역이 없어요</p>
               {showPricingLink && (
                  <ButtonLink href="/pricing" variant="outline" size="field" className="mt-5">
                     요금제 보기
                  </ButtonLink>
               )}
            </div>
         );
      }
      return (
         <>
            <div className="hidden @2xl:block">
               <PaymentTable payments={list.items} />
            </div>
            <div className="@2xl:hidden">
               <PaymentCardList payments={list.items} />
            </div>
            <Pagination
               page={page}
               totalPages={list.totalPages}
               onChange={handlePageChange}
               className="mt-6"
            />
         </>
      );
   };

   return (
      <section ref={rootRef} className="@container">
         <h2 className="text-brand-brown mb-4 text-base font-bold">결제 내역</h2>
         {renderList()}
         <p className="mt-5 text-xs break-keep text-black/40">
            플랜 만료 시 즉시 사이트 공개가 중지돼요. 환불은 되지 않고, 연장은 직접 눌러야 해요.
         </p>
      </section>
   );
}

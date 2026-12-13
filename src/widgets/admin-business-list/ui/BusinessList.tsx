'use client';

import { useRef, useState } from 'react';
import {
   useAdminBusinessVerifications,
   type VerificationCounts,
   type VerificationStatus,
} from '@/entities/admin-business';
import { LoadError } from '@/shared/ui/LoadError';
import { Pagination } from '@/shared/ui/Pagination';
import { scrollAreaToTop } from '@/shared/ui/ScrollArea';
import { BusinessCardList } from './BusinessCardList';
import { BusinessTable } from './BusinessTable';
import { BusinessTabs } from './BusinessTabs';

const PAGE_SIZE = 8;

const EMPTY_TEXT: Record<VerificationStatus, string> = {
   APPROVED: '승인 내역이 없어요',
   REJECTED: '반려 내역이 없어요',
   ERROR: '오류 내역이 없어요',
};

// 사업자 인증 내역: 결과 탭, 표(넓은 화면)/카드(좁은 화면), 페이지 이동.
export function BusinessList() {
   const rootRef = useRef<HTMLDivElement>(null);
   const [filter, setFilter] = useState<VerificationStatus | null>(null); // null = 전체
   const [page, setPage] = useState(1);
   const list = useAdminBusinessVerifications(page, PAGE_SIZE, filter);

   // 불러오는 동안에도 탭의 개수와 페이지 버튼을 남기려고 마지막으로 안 값을 기억한다.
   // (페이지 버튼이 사라지면 키보드로 페이지를 넘길 때 포커스를 잃는다.)
   const [counts, setCounts] = useState<VerificationCounts | null>(null);
   const [totalPages, setTotalPages] = useState(0);
   if (list.status === 'success') {
      if (list.counts !== counts) setCounts(list.counts);
      if (list.totalPages !== totalPages) setTotalPages(list.totalPages);
      // 보고 있던 페이지가 사라졌으면 마지막 페이지로 옮긴다.
      if (list.totalPages > 0 && page > list.totalPages) setPage(list.totalPages);
   }

   const changeFilter = (next: VerificationStatus | null) => {
      if (next === filter) return;
      setFilter(next);
      setPage(1);
      setTotalPages(0);
   };

   const renderList = () => {
      if (list.status === 'loading') {
         return (
            <div role="status">
               <span className="sr-only">사업자 인증 내역을 불러오는 중이에요</span>
               <div aria-hidden className="animate-pulse space-y-2">
                  {[0, 1, 2].map((row) => (
                     <div key={row} className="bg-field-readonly h-16 rounded-xl" />
                  ))}
               </div>
            </div>
         );
      }
      if (list.status === 'error') return <LoadError message={list.message} onRetry={list.retry} />;
      if (list.items.length === 0) {
         return (
            <div className="border-brand-line rounded-2xl border border-dashed px-6 py-16 text-center">
               <p className="text-sm font-bold text-black">
                  {filter ? EMPTY_TEXT[filter] : '아직 인증 내역이 없어요'}
               </p>
            </div>
         );
      }
      return (
         <>
            <div className="hidden @3xl:block">
               <BusinessTable items={list.items} />
            </div>
            <div className="@3xl:hidden">
               <BusinessCardList items={list.items} />
            </div>
         </>
      );
   };

   return (
      <div ref={rootRef} className="@container">
         <BusinessTabs value={filter} counts={counts} onChange={changeFilter} />
         <div className="mt-5">{renderList()}</div>
         {list.status !== 'error' && (
            <Pagination
               page={page}
               totalPages={totalPages}
               onChange={(next) => {
                  setPage(next);
                  scrollAreaToTop(rootRef.current);
               }}
               className="mt-6"
            />
         )}
      </div>
   );
}

'use client';

import { useRef, useState } from 'react';
import { useAdminMembers } from '@/entities/admin-member';
import { LoadError } from '@/shared/ui/LoadError';
import { Pagination } from '@/shared/ui/Pagination';
import { scrollAreaToTop } from '@/shared/ui/ScrollArea';
import { SearchBox } from '@/shared/ui/SearchBox';
import { MemberCardList } from './MemberCardList';
import { MemberTable } from './MemberTable';

const PAGE_SIZE = 9;
const KEYWORD_MAX = 50; // 서버가 받는 검색어 길이

// 회원 목록: 검색, 표(넓은 화면)/카드(좁은 화면), 페이지 이동.
// 표와 카드는 화면 폭이 아니라 이 영역의 폭(768px)으로 바꾼다. 사이드바가 있으면 화면이 넓어도 본문은 좁기 때문이다.
export function MemberList() {
   const rootRef = useRef<HTMLDivElement>(null);
   const [draft, setDraft] = useState(''); // 입력 중인 글자
   const [keyword, setKeyword] = useState(''); // 지금 적용된 검색어
   const [page, setPage] = useState(1);
   const list = useAdminMembers(page, PAGE_SIZE, keyword);

   const search = (next: string) => {
      setKeyword(next);
      setPage(1);
   };

   // 보고 있던 페이지가 사라졌으면(회원 수가 줄었을 때) 마지막 페이지로 옮긴다.
   if (list.status === 'success' && list.totalPages > 0 && page > list.totalPages) {
      setPage(list.totalPages);
   }

   const handlePageChange = (next: number) => {
      setPage(next);
      scrollAreaToTop(rootRef.current);
   };

   const renderList = () => {
      if (list.status === 'loading') {
         return (
            <div role="status">
               <span className="sr-only">회원 목록을 불러오는 중이에요</span>
               <div aria-hidden className="animate-pulse space-y-2">
                  {[0, 1, 2].map((row) => (
                     <div key={row} className="bg-field-readonly h-16 rounded-xl" />
                  ))}
               </div>
            </div>
         );
      }
      if (list.status === 'error') return <LoadError message={list.message} onRetry={list.retry} />;
      if (list.totalCount === 0) {
         return (
            <div className="border-brand-line rounded-2xl border border-dashed px-6 py-16 text-center">
               <p className="text-sm font-bold text-black">
                  {keyword ? '검색 결과가 없어요' : '아직 가입한 회원이 없어요'}
               </p>
               {keyword && (
                  <p className="mt-1 text-xs text-black/40">다른 검색어로 다시 찾아 보세요.</p>
               )}
            </div>
         );
      }
      return (
         <>
            <div className="hidden @3xl:block">
               <MemberTable members={list.items} />
            </div>
            <div className="@3xl:hidden">
               <MemberCardList members={list.items} />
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
      <div ref={rootRef} className="@container">
         <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[#A6A09B]" aria-live="polite">
               {list.status === 'success' && (
                  <>
                     {keyword ? '검색 결과' : '전체'}{' '}
                     <b className="text-brand-brown">{list.totalCount.toLocaleString('ko-KR')}</b>명
                  </>
               )}
            </p>
            {/* Enter로 검색하고, 입력을 모두 지우면 바로 전체 목록으로 돌아간다. */}
            <SearchBox
               label="회원 검색"
               placeholder="닉네임/사업장명, 이름, 이메일로 검색"
               spellCheck={false}
               maxLength={KEYWORD_MAX}
               value={draft}
               onChange={(event) => {
                  setDraft(event.target.value);
                  if (event.target.value === '') search('');
               }}
               onSubmit={() => search(draft.trim())}
               onClear={() => {
                  setDraft('');
                  search('');
               }}
               className="w-full @md:w-80"
            />
         </div>

         <div className="mt-2">{renderList()}</div>
      </div>
   );
}

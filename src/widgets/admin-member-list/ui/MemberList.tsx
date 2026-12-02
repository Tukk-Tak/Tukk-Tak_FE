'use client';

import { useState } from 'react';
import { getAdminMembers } from '@/entities/admin-member';
import { Pagination } from '@/shared/ui/Pagination';
import { SearchBox } from '@/shared/ui/SearchBox';
import { MemberCardList } from './MemberCardList';
import { MemberTable } from './MemberTable';

const PAGE_SIZE = 9;

// 회원 목록: 검색, 표(넓은 화면)/카드(좁은 화면), 페이지 이동.
// 표와 카드는 화면 폭이 아니라 이 영역의 폭(768px)으로 바꾼다. 사이드바가 있으면 화면이 넓어도 본문은 좁기 때문이다.
export function MemberList({ mock }: { mock?: string }) {
   const [draft, setDraft] = useState(''); // 입력 중인 글자
   const [keyword, setKeyword] = useState(''); // 지금 적용된 검색어
   const [page, setPage] = useState(1);

   const search = (next: string) => {
      setKeyword(next);
      setPage(1);
   };

   const { items, totalCount } = getAdminMembers({ page, size: PAGE_SIZE, keyword, mock });

   return (
      <div className="@container">
         <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[#A6A09B]" aria-live="polite">
               {keyword ? '검색 결과' : '전체'}{' '}
               <b className="text-brand-brown">{totalCount.toLocaleString('ko-KR')}</b>명
            </p>
            {/* Enter로 검색하고, 입력을 모두 지우면 바로 전체 목록으로 돌아간다. */}
            <SearchBox
               label="회원 검색"
               placeholder="닉네임/사업장명, 이름, 이메일로 검색"
               spellCheck={false}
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

         <div className="mt-2">
            {totalCount === 0 ? (
               <div className="border-brand-line rounded-2xl border border-dashed px-6 py-16 text-center">
                  <p className="text-sm font-bold text-black">
                     {keyword ? '검색 결과가 없어요' : '아직 가입한 회원이 없어요'}
                  </p>
                  {keyword && (
                     <p className="mt-1 text-xs text-black/40">다른 검색어로 다시 찾아 보세요.</p>
                  )}
               </div>
            ) : (
               <>
                  <div className="hidden @3xl:block">
                     <MemberTable members={items} />
                  </div>
                  <div className="@3xl:hidden">
                     <MemberCardList members={items} />
                  </div>
               </>
            )}
         </div>

         <Pagination
            page={page}
            totalPages={Math.ceil(totalCount / PAGE_SIZE)}
            onChange={setPage}
            className="mt-6"
         />
      </div>
   );
}

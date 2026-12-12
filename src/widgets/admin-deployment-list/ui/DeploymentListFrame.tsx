'use client';

import { useRef, type ReactNode } from 'react';
import type { DeploymentPageState } from '@/entities/admin-deployment';
import { LoadError } from '@/shared/ui/LoadError';
import { Pagination } from '@/shared/ui/Pagination';
import { scrollAreaToTop } from '@/shared/ui/ScrollArea';
import { SearchBox } from '@/shared/ui/SearchBox';
import { KEYWORD_MAX, type DeploymentSearch } from '../model/useDeploymentSearch';

interface DeploymentListFrameProps<Item> {
   title: string;
   description: string;
   emptyText: string; // 검색하지 않았는데 하나도 없을 때
   search: DeploymentSearch;
   list: DeploymentPageState<Item>;
   children: (items: Item[]) => ReactNode; // 표와 카드
}

// 배포 목록 화면의 틀: 제목과 검색창, 로딩·오류·빈 상태, 페이지 이동.
export function DeploymentListFrame<Item>({
   title,
   description,
   emptyText,
   search,
   list,
   children,
}: DeploymentListFrameProps<Item>) {
   const rootRef = useRef<HTMLDivElement>(null);
   const { draft, setDraft, keyword, page, setPage } = search;

   // 보고 있던 페이지가 사라졌으면(개수가 줄었을 때) 마지막 페이지로 옮긴다.
   if (list.status === 'success' && list.totalPages > 0 && page > list.totalPages) {
      setPage(list.totalPages);
   }

   const renderList = () => {
      if (list.status === 'loading') {
         return (
            <div role="status">
               <span className="sr-only">{title} 목록을 불러오는 중이에요</span>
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
                  {keyword ? '검색 결과가 없어요' : emptyText}
               </p>
               {keyword && (
                  <p className="mt-1 text-xs text-black/40">다른 검색어로 다시 찾아 보세요.</p>
               )}
            </div>
         );
      }
      return (
         <>
            {children(list.items)}
            <Pagination
               page={page}
               totalPages={list.totalPages}
               onChange={(next) => {
                  setPage(next);
                  scrollAreaToTop(rootRef.current);
               }}
               className="mt-6"
            />
         </>
      );
   };

   return (
      <div ref={rootRef} className="@container">
         <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
               <h1 className="text-2xl font-bold text-black md:text-3xl">{title}</h1>
               <p className="mt-2 text-sm text-[#A6A09B]">{description}</p>
            </div>
            {/* Enter로 검색하고, 입력을 모두 지우면 바로 전체 목록으로 돌아간다. */}
            <SearchBox
               label={`${title} 검색`}
               placeholder="제작자 또는 사이트 링크로 검색"
               spellCheck={false}
               maxLength={KEYWORD_MAX}
               value={draft}
               onChange={(event) => {
                  setDraft(event.target.value);
                  if (event.target.value === '') search.search('');
               }}
               onSubmit={() => search.search(draft.trim())}
               onClear={() => {
                  setDraft('');
                  search.search('');
               }}
               className="w-full @md:w-80"
            />
         </div>

         <div className="mt-5">{renderList()}</div>
      </div>
   );
}

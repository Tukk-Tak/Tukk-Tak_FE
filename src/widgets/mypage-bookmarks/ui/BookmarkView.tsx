'use client';

import { useEffect, useRef } from 'react';
import { PostCard, useBookmarkedPosts } from '@/entities/post';
import { useSession } from '@/entities/user/model/useSession';
import { RemoveBookmarkButton } from '@/features/bookmark-remove';
import { Button } from '@/shared/ui/Button';
import { Pagination } from '@/shared/ui/Pagination';
import { scrollAreaToTop } from '@/shared/ui/ScrollArea';
import { setBookmarkTotal } from '../model/bookmarkTotalStore';
import { useBookmarkPage } from '../model/useBookmarkPage';
import { BookmarkEmpty } from './BookmarkEmpty';
import { BookmarkListSkeleton } from './BookmarkListSkeleton';

// 한 페이지에 보여 주는 글 수. 3열 × 2행이다. (서버 기본값과도 같다.)
const PAGE_SIZE = 6;

function BookmarkContent() {
   const rootRef = useRef<HTMLDivElement>(null);
   const { page, goToPage, syncPage } = useBookmarkPage();
   const list = useBookmarkedPosts(page, PAGE_SIZE);

   // 서버는 범위를 넘은 페이지를 마지막 페이지로 맞춰 주지 않고 빈 목록만 돌려준다.
   // (북마크를 해제해서 페이지가 줄었거나 주소의 page를 직접 고친 경우) 북마크가 있는데 요청한 페이지가 마지막 페이지보다 크면 마지막 페이지로 옮기고, 주소도 맞춘다.
   const lastPage = list.status === 'success' && list.totalPages > 0 ? list.totalPages : null;
   const outOfRange = lastPage !== null && page > lastPage;
   useEffect(() => {
      if (outOfRange && lastPage !== null) syncPage(lastPage);
   }, [outOfRange, lastPage, syncPage]);

   // 머리말의 "총 N개"가 같은 값을 보여 주게 알린다. 이 화면을 떠나면 비운다.
   const totalCount = list.status === 'success' ? list.totalCount : null;
   useEffect(() => {
      setBookmarkTotal(totalCount);
   }, [totalCount]);
   useEffect(() => () => setBookmarkTotal(null), []);

   if (list.status === 'loading') return <BookmarkListSkeleton />;

   if (list.status === 'error') {
      return (
         <div role="alert" className="flex flex-col items-center px-4 py-20 text-center">
            <p className="text-sm text-black/60">{list.message}</p>
            <Button variant="outline" size="field" onClick={list.retry} className="mt-5">
               다시 시도
            </Button>
         </div>
      );
   }

   // 북마크가 하나도 없으면 빈 화면이다. (마지막 한 개를 해제했을 때도 서버 확인을 기다리지 않고 바로 보여 준다.)
   if (list.totalCount === 0) return <BookmarkEmpty />;

   // 해제해서 이 페이지가 비었는데 아직 서버에서 새 목록을 받는 중이거나, 범위를 넘어 페이지를 옮기는 중이면 자리 표시를 보여 준다.
   if (outOfRange || (list.posts.length === 0 && list.refreshing)) return <BookmarkListSkeleton />;

   const handlePageChange = (next: number) => {
      goToPage(next);
      // 스크롤은 페이지가 아니라 main 안의 스크롤 영역에서 일어나므로, 새 페이지의 맨 위부터 보이게 그 영역을 올린다.
      scrollAreaToTop(rootRef.current);
   };

   return (
      <div ref={rootRef} className="mt-8">
         <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {list.posts.map((post) => (
               <li key={post.id} className="flex">
                  <div className="w-full">
                     <PostCard
                        post={post}
                        thumbnailAction={
                           <RemoveBookmarkButton
                              postId={post.id}
                              onRemoved={() => list.removePost(post.id)}
                           />
                        }
                     />
                  </div>
               </li>
            ))}
         </ul>
         <Pagination
            page={page}
            totalPages={list.totalPages}
            onChange={handlePageChange}
            className="mt-10"
         />
      </div>
   );
}

// 마이페이지 북마크 화면의 본문. 로그인 여부는 마이페이지 공용 틀(MypageLayout)이 지키므로 여기서는 사용자가 있을 때만 그린다.
// 계정별 key를 주어, 다른 탭에서 다른 계정으로 로그인하면 이전 계정의 북마크 목록이 남지 않고 새로 불러온다.
export function BookmarkView() {
   const { user } = useSession();
   if (!user) return null;

   return <BookmarkContent key={user.nickname} />;
}

// ⚠️ 이 파일에는 상태 관리나 API 호출 로직을 직접 작성하지 않습니다. 조립만 합니다.
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { MypagePageHeader } from '@/widgets/mypage-layout';
import { BookmarkListSkeleton, BookmarkTotal, BookmarkView } from '@/widgets/mypage-bookmarks';

export const metadata: Metadata = {
   title: '북마크 | 뚝딱',
};

export default function MypageBookmarksPage() {
   return (
      <>
         <MypagePageHeader
            eyebrow="BOOKMARKS"
            title="북마크"
            description="북마크한 게시물은 나만 볼 수 있어요."
            action={<BookmarkTotal />}
         />
         {/* 주소의 페이지 번호(useSearchParams)를 읽는 컴포넌트는 Suspense로 감싸야 한다. */}
         <Suspense fallback={<BookmarkListSkeleton />}>
            <BookmarkView />
         </Suspense>
      </>
   );
}

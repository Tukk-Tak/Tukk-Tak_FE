'use client';

import { useBookmarkTotal } from '../model/bookmarkTotalStore';

// 머리말 오른쪽의 "총 N개". 개수를 모르거나 0개이면 보여 주지 않는다. (북마크가 없을 때는 아래 빈 화면이 안내한다.)
// 시안에서 설명 문구와 같은 줄에 오도록 위쪽 여백을 둔다.
export function BookmarkTotal() {
   const total = useBookmarkTotal();
   if (total === null || total === 0) return null;

   return <p className="mt-14 text-sm text-black/50">총 {total}개</p>;
}

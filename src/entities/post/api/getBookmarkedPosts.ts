import { ApiError, apiFetch } from '@/shared/lib/apiClient';
import type { PostPage } from '../types';
import { toPostSummary, type PostSummaryData } from './getPosts';

interface BookmarkedPostPageData {
   bookmarks?: PostSummaryData[];
   page?: number;
   size?: number;
   totalElements?: number;
   totalPages?: number;
}

// 북마크한 글 모아보기 GET /post/bookmarklist (Bearer 토큰)
// 내가 북마크한 글만 돌아오고, 북마크를 누른 최신순이다. (제일 최근에 북마크한 글이 맨 위)
// 항목에는 태그와 북마크 여부가 없다. 북마크한 글만 오므로 bookmarked는 항상 true로 보고, 태그는 비워 둔다.
// - page(1부터)·size(1~30)가 범위를 벗어나거나 숫자가 아니면 400이고, 문구는 서버 message를 그대로 보여 준다.
// - 북마크한 글이 없으면 빈 배열이다. 범위를 넘은 page도 빈 배열이 오므로, 그 처리는 호출하는 화면이 한다.
// 로그인 토큰이 없거나 만료되면 401이고, 그때는 apiClient가 로그아웃과 안내를 처리한다.
export async function getBookmarkedPosts(
   page: number,
   pageSize: number,
   signal?: AbortSignal,
): Promise<PostPage> {
   const search = new URLSearchParams({ page: String(page), size: String(pageSize) });

   const data = await apiFetch<BookmarkedPostPageData | null>(
      `/post/bookmarklist?${search.toString()}`,
      { signal },
   );
   if (!data || !Array.isArray(data.bookmarks)) {
      throw new ApiError('UNKNOWN', '북마크 목록을 불러오지 못했어요. 잠시 후 다시 시도해주세요');
   }

   return {
      posts: data.bookmarks.map((item) => ({ ...toPostSummary(item), bookmarked: true })),
      totalCount: data.totalElements ?? 0,
      page: data.page ?? page,
      totalPages: data.totalPages ?? 0,
   };
}

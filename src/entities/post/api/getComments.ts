import { ApiError, apiFetch } from '@/shared/lib/apiClient';
import { COMMENT_PAGE_SIZE, type CommentPage } from '../commentTypes';
import { toCommentView, type CommentData } from './commentMapper';

interface CommentPageData {
   comments?: CommentData[];
   page?: number;
   size?: number;
   totalElements?: number;
   totalPages?: number;
}

// 게시물의 댓글(최상위) 한 페이지 조회 GET /post/comment/{postId}?page=&size= (최신순, 로그인 없이도 조회)
// - page(1부터)·size(1~30)가 범위를 벗어나면 400이다. 범위를 넘은 page는 마지막 페이지가 아니라 빈 목록이 오므로 화면이 처리한다.
// - 삭제된 댓글과 볼 수 없는 비공개 댓글은 닉네임·내용이 null로 오고, 없는 글은 404다. (문구는 서버 message를 그대로 보여 준다)
export async function getComments(
   postId: string,
   { page }: { page: number },
   signal?: AbortSignal,
): Promise<CommentPage> {
   const search = new URLSearchParams({ page: String(page), size: String(COMMENT_PAGE_SIZE) });
   const data = await apiFetch<CommentPageData | null>(
      `/post/comment/${encodeURIComponent(postId)}?${search.toString()}`,
      { signal },
   );
   if (!data || !Array.isArray(data.comments)) {
      throw new ApiError('UNKNOWN', '댓글을 불러오지 못했어요. 잠시 후 다시 시도해주세요');
   }

   return {
      comments: data.comments.map((item) => toCommentView(item, { postId, parentId: null })),
      totalCount: data.totalElements ?? 0,
      page: data.page ?? page,
      totalPages: data.totalPages ?? 0,
   };
}

import { useCallback, useEffect, useState } from 'react';
import { toApiError } from '@/shared/lib/apiClient';
import { getBookmarkedPosts } from '../api/getBookmarkedPosts';
import type { PostPage, PostSummary } from '../types';

interface Settled {
   page: number;
   attempt: number;
   // 이 결과를 받은 요청이 몇 번째 새로고침(reloads)이었는지
   reload: number;
   outcome: { data: PostPage } | { message: string };
}

// 마이페이지에서 북마크한 글을 페이지별로 불러온다. 실패하면 이유와 다시 시도(retry)를 돌려준다.
// - 페이지를 빠르게 바꿔도 가장 마지막 페이지의 결과만 반영한다. (이전 요청의 응답이 늦게 와도 무시한다. 현재 페이지의 결과가 없는 동안은 loading이다.)
// - 계정이 바뀌어도(다른 탭에서 다른 계정으로 로그인) 이전 계정의 목록이 남지 않게, 쓰는 쪽이 계정별 key로 이 훅을 새로 시작해야 한다.
//
// 북마크를 해제하면(removePost) 그 글을 목록에서 바로 빼고, 서버에서 현재 페이지를 다시 받아 빈 자리를 채운다.
// 다시 받는 동안에는 지금 목록을 그대로 보여 준다. (refreshing) 새 결과가 오면 서버 값이 우선이다.
export function useBookmarkedPosts(page: number, pageSize: number) {
   const [attempt, setAttempt] = useState(0);
   const [reloads, setReloads] = useState(0);
   const [settled, setSettled] = useState<Settled | null>(null);
   // 해제해서 목록에서 뺀 글. 새 결과를 받으면 비운다.
   const [removedIds, setRemovedIds] = useState<ReadonlySet<string>>(new Set());

   useEffect(() => {
      // 화면을 떠나거나 조건이 바뀌면 진행 중인 요청을 끊는다. (끊긴 요청의 결과와 오류는 쓰지 않는다.)
      const controller = new AbortController();

      getBookmarkedPosts(page, pageSize, controller.signal)
         .then((data) => {
            if (controller.signal.aborted) return;
            setSettled({ page, attempt, reload: reloads, outcome: { data } });
            setRemovedIds(new Set());
         })
         .catch((error: unknown) => {
            if (!controller.signal.aborted) {
               setSettled({
                  page,
                  attempt,
                  reload: reloads,
                  outcome: { message: toApiError(error).message },
               });
            }
         });

      return () => {
         controller.abort();
      };
   }, [page, pageSize, attempt, reloads]);

   const retry = useCallback(() => setAttempt((count) => count + 1), []);

   const removePost = useCallback((id: string) => {
      setRemovedIds((prev) => new Set(prev).add(id));
      setReloads((count) => count + 1);
   }, []);

   // 지금 페이지의 결과가 아직 없으면 불러오는 중이다. (새로고침 중에는 이전 결과를 계속 쓴다.)
   const current = settled && settled.page === page && settled.attempt === attempt ? settled : null;
   if (!current) return { status: 'loading' as const, retry, removePost };

   if ('message' in current.outcome) {
      return { status: 'error' as const, message: current.outcome.message, retry, removePost };
   }

   const { data } = current.outcome;
   const posts: PostSummary[] = data.posts.filter((post) => !removedIds.has(post.id));
   // 뺀 글만큼 전체 개수도 줄여 보여 준다. (서버 값을 다시 받으면 그 값을 따른다.)
   const removedCount = data.posts.length - posts.length;
   return {
      status: 'success' as const,
      posts,
      totalCount: Math.max(0, data.totalCount - removedCount),
      totalPages: data.totalPages,
      refreshing: current.reload !== reloads,
      retry,
      removePost,
   };
}

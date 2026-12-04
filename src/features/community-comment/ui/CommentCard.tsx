'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSession } from '@/entities/user/model/useSession';
import { LoginRequiredModal } from '@/shared/ui/LoginRequiredModal';
import { Pagination } from '@/shared/ui/Pagination';
import { ScrollArea } from '@/shared/ui/ScrollArea';
import { CommentUiContext, type CommentUi, type ComposerTarget } from '../model/commentUi';
import { useComments } from '../model/useComments';
import { useCommentStream, type CommentStreamChange } from '../model/useCommentStream';
import { CommentInput } from './CommentInput';
import { CommentList } from './CommentList';
import { GuestLoginBox } from './GuestLoginBox';

// 실시간으로 알려진 답글 변화의 횟수. all은 모든 스레드를, byRoot는 그 스레드만 다시 확인하라는 뜻이다.
interface ReplyVersions {
   all: number;
   byRoot: Record<string, number>;
}

// 댓글을 강조해 두는 시간
const HIGHLIGHT_MS = 2000;

const INPUT_PLACEHOLDER_CLASS =
   'flex h-11 w-full items-center rounded-xl border border-brand-line bg-field-readonly px-4 text-sm text-black/30';

// 게시물 상세의 댓글 카드. 큰 화면에서는 화면에 붙어 있고(헤더 아래, 안쪽 목록만 스크롤), 작은 화면에서는 본문 아래에 이어진다.
// 제목 줄의 개수, 입력창, 댓글 목록, 페이지 번호를 담고, 답글 입력창·강조·로그인 안내처럼 여러 곳이 함께 쓰는 상태를 모아 둔다.
export function CommentCard({ postId }: { postId: string }) {
   const session = useSession();
   // 지금 보는 사람. 세션을 확인하는 동안은 null이다. 사용자가 바뀌면 내 댓글·비공개 열람 여부를 맞추려고 댓글을 다시 받는다.
   const viewer =
      session.status === 'ready'
         ? session.user
            ? `user:${session.user.nickname}`
            : 'guest'
         : null;

   // 댓글 페이지는 주소가 아니라 이 컴포넌트가 들고 있는다. (댓글 페이지까지 공유할 일은 없다.)
   const [page, setPage] = useState(1);
   const comments = useComments(postId, page, viewer);
   const listRef = useRef<HTMLDivElement>(null);

   const [composer, setComposer] = useState<ComposerTarget | null>(null);
   const [highlightId, setHighlightId] = useState<string | null>(null);
   const [loginPrompt, setLoginPrompt] = useState(false);
   const highlightTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

   const loggedIn = session.status === 'ready' && session.user !== null;
   const sessionReady = session.status === 'ready';

   // 서버는 범위를 넘은 페이지를 마지막 페이지로 맞춰 주지 않고 빈 목록만 돌려준다. (삭제로 페이지가 줄어든 경우 등)
   // 댓글이 있는데 요청한 페이지가 마지막 페이지보다 크면 마지막 페이지로 옮긴다.
   // 새로 불러오는 중(refreshing)에는 아직 이전 페이지의 데이터라서, 끝난 뒤에만 비교한다. (안 그러면 페이지 이동이 되돌려진다.)
   const lastPage =
      comments.status === 'success' && !comments.refreshing && comments.data.totalPages > 0
         ? comments.data.totalPages
         : null;
   useEffect(() => {
      if (lastPage !== null && page > lastPage) setPage(lastPage);
   }, [lastPage, page]);

   // 보는 사람이 바뀌면(로그인·로그아웃) 열려 있던 답글 입력창을 닫는다. 각 댓글은 새로 만들어지지만 입력창 대상은 여기서 들고 있어서,
   // 닫지 않으면 새로 만들어진 댓글이 같은 입력창을 다시 열어 버린다.
   const { viewerChanges } = comments;
   useEffect(() => {
      setComposer(null);
   }, [viewerChanges]);

   useEffect(
      () => () => {
         if (highlightTimer.current) clearTimeout(highlightTimer.current);
      },
      [],
   );

   const highlight = useCallback((id: string) => {
      setHighlightId(id);
      if (highlightTimer.current) clearTimeout(highlightTimer.current);
      highlightTimer.current = setTimeout(() => setHighlightId(null), HIGHLIGHT_MS);
   }, []);

   const { reload, refreshQuietly } = comments;

   // 다른 사람이 댓글을 쓰거나 지우면 서버가 실시간으로 알려 준다. 답글은 해당 스레드가 바로 다시 확인하고, 목록은 아래에서 다시 받는다.
   const [replyVersions, setReplyVersions] = useState<ReplyVersions>({ all: 0, byRoot: {} });
   // 목록에 아직 반영하지 않은 실시간 변화가 있는지
   const [listOutdated, setListOutdated] = useState(false);

   const handleRemoteChange = useCallback(({ replyRootIds, all }: CommentStreamChange) => {
      setListOutdated(true);
      if (!all && replyRootIds.length === 0) return;
      setReplyVersions((prev) => {
         const byRoot = { ...prev.byRoot };
         for (const id of replyRootIds) byRoot[id] = (byRoot[id] ?? 0) + 1;
         return { all: all ? prev.all + 1 : prev.all, byRoot };
      });
   }, []);
   useCommentStream(postId, handleRemoteChange);

   // 답글 입력창이 열려 있는 동안에는 목록 갱신을 미룬다. 새 댓글이 생기면 마지막 댓글이 다음 페이지로 밀려나면서
   // 그 댓글에 쓰던 답글이 사라질 수 있기 때문이다. 입력창을 닫으면(등록·취소) 바로 갱신한다.
   useEffect(() => {
      if (!listOutdated || composer) return;
      setListOutdated(false);
      refreshQuietly();
   }, [listOutdated, composer, refreshQuietly]);

   const ui = useMemo<CommentUi>(
      () => ({
         loggedIn,
         composer,
         openComposer: setComposer,
         closeComposer: (rootId) =>
            setComposer((prev) => (rootId === undefined || prev?.rootId === rootId ? null : prev)),
         highlightId,
         highlight,
         refresh: reload,
         remoteVersionOf: (rootId) => replyVersions.all + (replyVersions.byRoot[rootId] ?? 0),
         requireLogin: () => setLoginPrompt(true),
      }),
      [loggedIn, composer, highlightId, highlight, reload, replyVersions],
   );

   // 새 댓글은 최신순이라 1페이지 맨 위에 생긴다. 1페이지로 가서 다시 받고 맨 위로 스크롤한다.
   // (서버가 만든 댓글의 id를 주지 않아서 방금 쓴 댓글을 강조하지는 않는다.)
   const handleCreated = () => {
      setPage(1);
      reload();
      listRef.current?.scrollTo({ top: 0 });
   };

   const handlePageChange = (next: number) => {
      setComposer(null);
      setPage(next);
      // 페이지를 바꾸면 목록 맨 위부터 보이게 한다.
      listRef.current?.scrollTo({ top: 0 });
   };

   const data = comments.status === 'success' ? comments.data : null;

   return (
      <CommentUiContext.Provider value={ui}>
         <aside
            aria-label="댓글"
            className="flex flex-col overflow-hidden rounded-2xl border border-brand-line bg-white lg:sticky lg:top-6 lg:h-[calc(100dvh-var(--header-height)-4rem)]"
         >
            <div className="shrink-0 border-b border-brand-line px-5 py-5">
               <h2 className="text-sm font-bold text-black">
                  댓글
                  {data && <span className="ml-1.5 text-brand-brown">{data.totalCount}</span>}
               </h2>
               <div className="mt-3">
                  {comments.status === 'loading' || !sessionReady ? (
                     <div className={INPUT_PLACEHOLDER_CLASS}>댓글을 불러오는 중이에요</div>
                  ) : loggedIn ? (
                     <CommentInput postId={postId} onCreated={handleCreated} />
                  ) : (
                     <GuestLoginBox />
                  )}
               </div>
            </div>

            {/* 큰 화면에서만 카드 높이에 맞춰 이 영역 안에서 스크롤된다. 작은 화면에서는 높이가 내용만큼 늘어난다. */}
            <ScrollArea
               label="댓글 목록"
               viewportRef={listRef}
               aria-busy={comments.status === 'success' && comments.refreshing}
               className="lg:min-h-0 lg:flex-1"
            >
               <CommentList
                  status={comments.status}
                  comments={data?.comments ?? []}
                  message={comments.status === 'error' ? comments.message : undefined}
                  onRetry={comments.reload}
                  canWrite={loggedIn}
                  viewerVersion={comments.viewerChanges}
               />
            </ScrollArea>

            {data && data.totalPages > 1 && (
               <div className="shrink-0 border-t border-brand-line py-3">
                  <Pagination
                     page={data.page}
                     totalPages={data.totalPages}
                     onChange={handlePageChange}
                  />
               </div>
            )}
         </aside>

         {loginPrompt && <LoginRequiredModal onCancel={() => setLoginPrompt(false)} />}
      </CommentUiContext.Provider>
   );
}

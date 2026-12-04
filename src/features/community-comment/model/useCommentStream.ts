import { useEffect, useRef } from 'react';
import { runSseConnection } from '@/shared/lib/sseConnection';

// 이 시간 안에 몰려 온 이벤트는 묶어서 한 번만 알린다. (댓글이 연달아 달릴 때마다 목록을 다시 받지 않게)
const COALESCE_MS = 500;

export interface CommentStreamChange {
   // 답글에 변화가 있었던 스레드(최상위 댓글 id)
   replyRootIds: string[];
   // 연결이 새로 맺어져서, 그동안의 변화를 알 수 없으니 펼쳐 둔 답글도 모두 확인해야 하는지
   all: boolean;
}

// 이벤트의 data에서 답글이 달린 스레드 id를 읽는다. 최상위 댓글의 변화이거나 읽을 수 없으면 null이다.
function parentIdOf(data: string): string | null {
   try {
      const id = (JSON.parse(data) as { parentCommentId?: unknown } | null)?.parentCommentId;
      return typeof id === 'number' || typeof id === 'string' ? String(id) : null;
   } catch {
      return null;
   }
}

// 게시물의 댓글 실시간 구독 GET /post/comment/{postId}/sse
// 댓글 화면이 보이는 동안 연결하고, 화면을 나가면 끊는다. 서버는 내용 없이 "comment" 이벤트로 변화만 알려 주므로(비공개 댓글 때문),
// 내용은 호출하는 쪽이 조회 API로 다시 받는다.
// - 누구나 볼 수 있는 구독이라 토큰을 붙이지 않는다. (만료 토큰 때문에 재발급·로그아웃이 일어나지 않게)
// - 연결이 맺어질 때마다(처음, 30분 만료 뒤 재연결 포함) 놓친 변화가 있을 수 있어서 전체를 확인하라고 알린다.
// - 없거나 삭제된 글(404)은 다시 시도하지 않는다.
// - 탭이 가려지면 연결을 끊고, 다시 보이면 새로 연결한다. (브라우저가 한 서버에 동시에 맺는 연결 수가 적어서(HTTP/1.1은 6개),
//   글을 연 탭이 여러 개면 구독만으로 자리가 차 다른 요청이 멈출 수 있다.)
export function useCommentStream(postId: string, onChange: (change: CommentStreamChange) => void) {
   // 핸들러가 바뀌어도 다시 연결하지 않게 최신 핸들러를 ref로 들고 있는다.
   const handlerRef = useRef(onChange);
   useEffect(() => {
      handlerRef.current = onChange;
   });

   useEffect(() => {
      let controller: AbortController | null = null;
      let timer: ReturnType<typeof setTimeout> | null = null;
      const pendingRootIds = new Set<string>();

      const flush = (all: boolean) => {
         if (timer) clearTimeout(timer);
         timer = null;
         const replyRootIds = [...pendingRootIds];
         pendingRootIds.clear();
         handlerRef.current({ replyRootIds, all });
      };

      const connect = () => {
         if (controller) return;
         controller = new AbortController();
         void runSseConnection({
            path: `/post/comment/${encodeURIComponent(postId)}/sse`,
            auth: false,
            signal: controller.signal,
            stopStatuses: [401, 403, 404],
            onOpen: () => flush(true),
            onMessage: (message) => {
               if (message.event !== 'comment') return;
               const rootId = parentIdOf(message.data);
               if (rootId) pendingRootIds.add(rootId);
               // 첫 이벤트에서 시간을 재기 시작한다. (이벤트가 계속 와도 미뤄지기만 하지 않게)
               timer ??= setTimeout(() => flush(false), COALESCE_MS);
            },
         });
      };

      const disconnect = () => {
         controller?.abort();
         controller = null;
      };

      const syncWithVisibility = () => {
         if (document.visibilityState === 'hidden') disconnect();
         else connect();
      };

      document.addEventListener('visibilitychange', syncWithVisibility);
      syncWithVisibility();

      return () => {
         document.removeEventListener('visibilitychange', syncWithVisibility);
         disconnect();
         if (timer) clearTimeout(timer);
      };
   }, [postId]);
}

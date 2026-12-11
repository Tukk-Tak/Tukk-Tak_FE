import { useCallback, useEffect, useRef, useState } from 'react';
import { getReplies, type CommentView } from '@/entities/post';
import { toApiError } from '@/shared/lib/apiClient';

interface RepliesState {
   expanded: boolean;
   items: CommentView[];
   // 처음 한 번이라도 불러왔는지
   loaded: boolean;
   // 불러온 뒤에 서버의 답글이 바뀌었을 수 있는지. 다음에 펼칠 때 다시 받는다.
   stale: boolean;
   status: 'idle' | 'loading' | 'error';
   message: string | null;
}

const INITIAL: RepliesState = {
   expanded: false,
   items: [],
   loaded: false,
   stale: false,
   status: 'idle',
   message: null,
};

// 한 스레드(최상위 댓글 하나)의 대댓글. 처음에는 접혀 있고, 펼치면 한 번에 모두 불러온다. (서버가 페이지 없이 배열로 준다.)
// 답글을 쓰거나 지운 뒤에는 reload로 다시 받는다. 이미 보여 주던 목록은 새로 받는 동안 그대로 둔다.
// replyCount는 서버가 알려 준 답글 수이고, 0이면 불러올 것이 없어서 요청을 보내지 않는다.
//
// remoteVersion은 이 스레드에 다른 사람의 변화가 실시간으로 알려질 때마다 올라간다.
// 펼쳐 두었으면 조용히 다시 받고(실패해도 보던 답글을 둔다), 접혀 있고 이미 불러왔으면 다음에 펼칠 때 다시 받는다.
export function useReplies(
   postId: string,
   rootId: string,
   replyCount: number,
   remoteVersion: number,
) {
   const [state, setState] = useState<RepliesState>(INITIAL);
   // 요청마다 올라가는 번호. 오래된 요청의 응답이 늦게 도착해도 무시한다.
   const requestRef = useRef(0);
   // 가장 마지막에 시작한 요청. 먼저 시작한 요청을 기다리던 쪽도 마지막 요청이 끝날 때까지 기다리게 한다.
   // (답글을 등록하고 기다리는 사이 실시간 갱신이 겹쳐도, 새 답글이 보인 뒤에 입력창이 닫힌다.)
   const latestRef = useRef<Promise<void>>(Promise.resolve());
   // 마지막으로 시작한 요청의 응답을 아직 기다리는 중인지. (조용한 갱신은 status를 바꾸지 않아서 따로 기억한다.)
   const inFlightRef = useRef(false);
   // 진행 중인 요청을 끊는 데 쓴다. 새로 불러오면 이전 요청을, 댓글이 화면에서 사라지면 남은 요청을 끊는다.
   const controllerRef = useRef<AbortController | null>(null);

   useEffect(() => () => controllerRef.current?.abort(), []);

   // 불러오기를 끝낼 때까지 기다리고, 실패해도 던지지 않는다. (실패는 status로 알린다.)
   // quiet: 실시간 갱신. 불러오는 표시를 띄우지 않고, 실패해도 보던 답글을 둔다.
   const load = useCallback(
      (quiet = false): Promise<void> => {
         const request = ++requestRef.current;
         controllerRef.current?.abort();
         const controller = new AbortController();
         controllerRef.current = controller;
         inFlightRef.current = true;
         setState((prev) =>
            quiet ? prev : { ...prev, expanded: true, status: 'loading', message: null },
         );

         const run = (async () => {
            try {
               const items = await getReplies(postId, rootId, controller.signal);
               if (request !== requestRef.current) return latestRef.current;
               inFlightRef.current = false;
               setState((prev) => ({
                  ...prev,
                  items,
                  loaded: true,
                  stale: false,
                  status: 'idle',
                  message: null,
               }));
            } catch (error) {
               if (request !== requestRef.current) return latestRef.current;
               // 화면에서 사라져서 끊은 요청이다. 보여 줄 곳이 없으므로 아무것도 하지 않는다.
               if (controller.signal.aborted) return;
               inFlightRef.current = false;
               setState((prev) =>
                  // 조용한 갱신의 실패는 알리지 않는다. 다만 보여 줄 답글을 아직 한 번도 받지 못했다면 오류를 알려야 한다.
                  quiet && prev.loaded
                     ? { ...prev, stale: true, status: 'idle' }
                     : { ...prev, status: 'error', message: toApiError(error).message },
               );
            }
         })();
         latestRef.current = run;
         return run;
      },
      [postId, rootId],
   );

   const stateRef = useRef(state);
   useEffect(() => {
      stateRef.current = state;
   });

   const seenVersionRef = useRef(remoteVersion);
   useEffect(() => {
      if (seenVersionRef.current === remoteVersion) return;
      seenVersionRef.current = remoteVersion;

      const current = stateRef.current;
      // 응답을 기다리는 중이면 접혀 있어도 새로 요청한다. 먼저 보낸 요청은 변화 전의 답글을 담아 올 수 있어서,
      // 그 응답은 버려야 한다. (기다리는 동안 다시 펼쳐도 새 답글이 보인다.)
      if (current.expanded || inFlightRef.current) void load(true);
      else if (current.loaded) setState((prev) => ({ ...prev, stale: true }));
   }, [remoteVersion, load]);

   const expand = useCallback(() => {
      setState((prev) => ({ ...prev, expanded: true }));
      const needsLoad = state.stale || (!state.loaded && replyCount > 0);
      if (needsLoad && state.status !== 'loading') void load();
   }, [load, replyCount, state.loaded, state.stale, state.status]);

   const collapse = useCallback(() => setState((prev) => ({ ...prev, expanded: false })), []);

   // 다시 받기·다시 시도. (버튼의 클릭 이벤트가 quiet로 넘어가지 않게 인자를 받지 않는다.)
   const reload = useCallback(() => load(), [load]);

   return { ...state, expand, collapse, reload, retry: reload };
}

import { ApiError, apiStream } from '@/shared/lib/apiClient';
import { readSse, type SseMessage } from '@/shared/lib/sse';

// 알림 실시간 구독(SSE) 연결 관리.
// 연결은 하나만 맺고, 여러 곳이 같은 연결에서 이벤트를 받을 수 있게 "이벤트 이름별 핸들러"를 등록하는 구조이다.
// - 처음 핸들러가 등록되면 연결하고, 마지막 핸들러가 빠지면 끊는다. (로그인한 사용자의 헤더가 떠 있는 동안만 쓰이므로, 로그아웃하면 끊긴다.)
// - 서버가 이벤트 이름을 붙여 보낸다. 지금 쓰는 이름은 'notification'(새 알림)이고, 'connect'는 연결 확인용이라 아무도 받지 않는다.
// - 다른 기능(예: 댓글 실시간 반영)이 이벤트를 받고 싶으면 subscribeStreamEvent(이름, 핸들러)로 등록하면 된다.

// 연결 주소. (Notion 명세에는 /notification/sse/connect로 적혀 있지만, 실제로 동작하는 Postman 요청은 /notification/connect이다.)
const CONNECT_PATH = '/notification/connect';

// 연결이 충분히 오래 유지된 뒤에 닫히면(서버의 연결 유효시간 30분 만료 등) 곧바로 다시 맺는다.
const RECONNECT_AFTER_CLOSE_MS = 1000;
// 연결이 실패하거나 열리자마자 닫히면 간격을 늘려 가며 다시 시도한다. (2초, 4초, 8초 … 최대 30초)
const RETRY_MIN_MS = 2000;
const RETRY_MAX_MS = 30_000;
// 연결이 이 시간 이상 유지된 뒤에 닫힌 것만 "안정적인 연결"로 보고 실패 횟수를 되돌린다.
// 정상 종료인지 오류인지는 따지지 않는다. (응답 헤더만 받고 곧바로 닫는 연결이 실패 횟수를 되돌려 재시도 간격이 늘지 않는 것을 막는다.)
const STABLE_CONNECTION_MS = 10_000;

type EventHandler = (data: string) => void;

const eventHandlers = new Map<string, Set<EventHandler>>();
const resyncHandlers = new Set<() => void>();
let controller: AbortController | null = null;

function hasSubscribers(): boolean {
   return eventHandlers.size > 0 || resyncHandlers.size > 0;
}

// 이 시간만큼 기다린다. 취소(abort)되면 바로 끝낸다.
function sleep(ms: number, signal: AbortSignal): Promise<void> {
   return new Promise((resolve) => {
      if (signal.aborted) {
         resolve();
         return;
      }
      const timer = setTimeout(done, ms);
      function done() {
         clearTimeout(timer);
         signal.removeEventListener('abort', done);
         resolve();
      }
      signal.addEventListener('abort', done, { once: true });
   });
}

// 핸들러 하나가 던져도 다른 핸들러와 연결에는 영향이 없게 한다.
function safely(handler: () => void) {
   try {
      handler();
   } catch {
      // 핸들러의 오류는 구독 연결과 상관없다.
   }
}

function dispatch(message: SseMessage) {
   eventHandlers.get(message.event)?.forEach((handler) => safely(() => handler(message.data)));
}

function emitResync() {
   resyncHandlers.forEach((handler) => safely(handler));
}

// 연결을 유지하는 반복. 서버가 닫거나 실패하면 다시 맺고, 다시 맺어지면 놓친 이벤트를 보충하라고 알린다.
// - 처음 연결에도 알린다. 화면이 뜰 때의 확인과 연결 사이에 생긴 알림은 서버가 다시 보내 주지 않기 때문이다.
// - 로그인 시간이 지나 401이 오면 다시 시도하지 않는다. (apiClient가 이미 로그아웃과 안내를 처리하고, 그러면 구독자도 모두 내려간다.)
//   토큰 재발급은 연동하지 않았으므로, 토큰이 만료된 뒤의 재연결은 로그아웃으로 이어진다.
async function run(signal: AbortSignal) {
   let failures = 0;
   let needsResync = true;

   while (!signal.aborted) {
      let openedAt = 0;

      try {
         const res = await apiStream(CONNECT_PATH, { signal });
         if (!res.body) throw new ApiError('UNKNOWN', '알림 연결을 열지 못했어요');

         openedAt = Date.now();
         if (needsResync) emitResync();
         needsResync = false;

         await readSse(res.body, dispatch);
      } catch (error) {
         if (signal.aborted) return;
         // 로그인이 풀렸거나(401) 권한이 없거나(403) 서버 주소가 없으면 다시 시도해도 같다.
         if (
            error instanceof ApiError &&
            (error.status === 401 || error.status === 403 || error.code === 'API_URL_MISSING')
         ) {
            return;
         }
      }

      // 서버가 연결을 닫았든(정상 종료) 오류로 끊겼든 여기부터는 같다.
      // 다시 맺는 사이에 온 알림이 있을 수 있어서, 다시 맺어지면 보충한다.
      needsResync = true;

      // 다시 맺기까지의 간격은 "연결이 얼마나 유지됐는가"로 정한다.
      // - 충분히 오래 유지됐다면(서버가 연결 유효시간 30분이 지나 닫는 일반적인 경우) 실패로 세지 않고 곧바로 다시 맺는다.
      // - 열리자마자 닫히거나 연결 자체가 실패하면 연속 실패로 세고 간격을 늘린다.
      //   (정상 종료여도 곧바로 닫히는 서버·프록시에서 1초마다 다시 맺고 보충 조회를 반복하지 않게 한다.)
      const stable = openedAt > 0 && Date.now() - openedAt >= STABLE_CONNECTION_MS;
      let waitMs = RECONNECT_AFTER_CLOSE_MS;
      if (stable) {
         failures = 0;
      } else {
         failures += 1;
         waitMs = Math.min(RETRY_MIN_MS * 2 ** (failures - 1), RETRY_MAX_MS);
      }

      await sleep(waitMs, signal);
   }
}

function start() {
   if (controller || !hasSubscribers()) return;

   const mine = new AbortController();
   controller = mine;
   void run(mine.signal).finally(() => {
      // 다시 시도하지 않고 끝났다면(로그인 풀림 등) 다음에 구독자가 등록될 때 새로 연결할 수 있게 비워 둔다.
      if (controller === mine) controller = null;
   });
}

function stopIfIdle() {
   if (hasSubscribers() || !controller) return;
   controller.abort();
   controller = null;
}

// 이벤트 이름별 핸들러를 등록한다. 돌려주는 함수를 부르면 등록이 풀린다.
// 같은 이벤트에 여러 핸들러를 등록할 수 있고, 핸들러에는 이벤트의 data(글자 그대로)가 넘어간다.
export function subscribeStreamEvent(event: string, handler: EventHandler): () => void {
   let handlers = eventHandlers.get(event);
   if (!handlers) {
      handlers = new Set();
      eventHandlers.set(event, handlers);
   }
   handlers.add(handler);
   start();

   return () => {
      const current = eventHandlers.get(event);
      current?.delete(handler);
      if (current && current.size === 0) eventHandlers.delete(event);
      stopIfIdle();
   };
}

// 연결이 (처음 또는 끊겼다가) 맺어졌을 때 불리는 핸들러를 등록한다.
// 맺어지기 전에 놓친 이벤트를 목록·상태를 다시 확인해서 보충하는 데 쓴다.
export function subscribeStreamResync(handler: () => void): () => void {
   resyncHandlers.add(handler);
   start();

   return () => {
      resyncHandlers.delete(handler);
      stopIfIdle();
   };
}

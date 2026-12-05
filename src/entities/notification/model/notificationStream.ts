import type { SseMessage } from '@/shared/lib/sse';
import { runSseConnection } from '@/shared/lib/sseConnection';

// 알림 실시간 구독(SSE) 연결 관리.
// 연결은 하나만 맺고, 여러 곳이 같은 연결에서 이벤트를 받을 수 있게 "이벤트 이름별 핸들러"를 등록하는 구조이다.
// - 처음 핸들러가 등록되면 연결하고, 마지막 핸들러가 빠지면 끊는다. (로그인한 사용자의 헤더가 떠 있는 동안만 쓰이므로, 로그아웃하면 끊긴다.)
// - 서버가 이벤트 이름을 붙여 보낸다. 지금 쓰는 이름은 'notification'(새 알림)이고, 'connect'는 연결 확인용이라 아무도 받지 않는다.
// - 같은 연결의 다른 이벤트를 받고 싶으면 subscribeStreamEvent(이름, 핸들러)로 등록하면 된다. (댓글 실시간 구독은 글마다 별도 연결이라 여기를 쓰지 않는다.)

// 연결 주소. (Notion 명세에는 /notification/sse/connect로 적혀 있지만, 실제로 동작하는 Postman 요청은 /notification/connect이다.)
const CONNECT_PATH = '/notification/connect';

type EventHandler = (data: string) => void;

const eventHandlers = new Map<string, Set<EventHandler>>();
const resyncHandlers = new Set<() => void>();
let controller: AbortController | null = null;

function hasSubscribers(): boolean {
   return eventHandlers.size > 0 || resyncHandlers.size > 0;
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

function start() {
   if (controller || !hasSubscribers()) return;

   const mine = new AbortController();
   controller = mine;
   // 연결 유지(재연결, 간격 늘리기)는 runSseConnection이 맡는다.
   // - 맺어질 때마다(처음 포함) 보충을 알린다. 화면이 뜰 때의 확인과 연결 사이에 생긴 알림은 서버가 다시 보내 주지 않기 때문이다.
   // - 로그인이 풀렸거나(401) 권한이 없으면(403) 다시 시도하지 않는다. (401은 apiClient가 로그아웃과 안내를 처리하고, 그러면 구독자도 모두 내려간다.)
   void runSseConnection({
      path: CONNECT_PATH,
      signal: mine.signal,
      stopStatuses: [401, 403],
      onOpen: emitResync,
      onMessage: dispatch,
   }).finally(() => {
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

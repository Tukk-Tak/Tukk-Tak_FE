import { ApiError, apiStream } from './apiClient';
import { readSse, type SseMessage } from './sse';

// 연결이 충분히 오래 유지된 뒤에 닫히면(서버의 연결 유효시간 30분 만료 등) 곧바로 다시 맺는다.
const RECONNECT_AFTER_CLOSE_MS = 1000;
// 연결이 실패하거나 열리자마자 닫히면 간격을 늘려 가며 다시 시도한다. (2초, 4초, 8초 … 최대 30초)
const RETRY_MIN_MS = 2000;
const RETRY_MAX_MS = 30_000;
// 연결이 이 시간 이상 유지된 뒤에 닫힌 것만 "안정적인 연결"로 보고 실패 횟수를 되돌린다.
// 정상 종료인지 오류인지는 따지지 않는다. (응답 헤더만 받고 곧바로 닫는 연결이 실패 횟수를 되돌려 재시도 간격이 늘지 않는 것을 막는다.)
const STABLE_CONNECTION_MS = 10_000;

interface SseConnectionOptions {
   path: string;
   // 로그인 토큰을 붙일지. (기본은 붙인다.)
   auth?: boolean;
   // 취소하면 연결을 끊고 끝낸다.
   signal: AbortSignal;
   // 이 HTTP 상태로 실패하면 다시 시도해도 같으므로 끝낸다.
   stopStatuses: number[];
   // 연결이 (처음 또는 끊겼다가) 맺어질 때마다 불린다. 맺어지기 전에 놓친 이벤트를 다시 확인해서 보충하는 데 쓴다.
   onOpen: () => void;
   onMessage: (message: SseMessage) => void;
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

// 실시간 구독(SSE) 연결을 유지하는 반복. 서버가 닫거나 실패하면 다시 맺는다. 알림과 댓글이 함께 쓴다.
// - 다시 맺을 때 액세스 토큰이 만료됐으면 apiStream이 재발급받아 연결한다. (auth가 false인 연결은 해당 없다.)
// - 취소(signal), stopStatuses의 오류, 서버 주소 미설정이면 다시 시도하지 않고 끝낸다.
// - 핸들러(onOpen, onMessage)가 던진 오류는 연결 실패로 다뤄 다시 맺는다.
export async function runSseConnection({
   path,
   auth,
   signal,
   stopStatuses,
   onOpen,
   onMessage,
}: SseConnectionOptions): Promise<void> {
   let failures = 0;

   while (!signal.aborted) {
      let openedAt = 0;

      try {
         const res = await apiStream(path, { signal, auth });
         if (!res.body) throw new ApiError('UNKNOWN', '실시간 연결을 열지 못했어요');

         openedAt = Date.now();
         onOpen();
         await readSse(res.body, onMessage);
      } catch (error) {
         if (signal.aborted) return;
         if (
            error instanceof ApiError &&
            (error.code === 'API_URL_MISSING' ||
               (error.status !== undefined && stopStatuses.includes(error.status)))
         ) {
            return;
         }
      }

      // 서버가 연결을 닫았든(정상 종료) 오류로 끊겼든 여기부터는 같다.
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

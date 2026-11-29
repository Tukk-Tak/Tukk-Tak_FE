import { useEffect, useRef } from 'react';
import { ApiError, apiStream } from '@/shared/lib/apiClient';
import { readSse } from '@/shared/lib/sse';
import { toNotification, type NotificationRaw } from '../api/notificationMapper';
import type { NotificationData } from '../types';

// 알림 구독(SSE) 연결 주소. 연결하면 서버가 새 알림이 생길 때마다 이벤트를 보낸다.
// (Notion 명세에는 /notification/sse/connect로 적혀 있지만, 실제로 동작하는 Postman 요청은 /notification/connect이다.)
const CONNECT_PATH = '/notification/connect';

// 서버가 연결 유효시간(30분)이 지나 닫으면 곧바로 다시 맺는다.
const RECONNECT_AFTER_CLOSE_MS = 1000;
// 연결이 실패하면 간격을 늘려 가며 다시 시도한다. (2초, 4초, 8초 … 최대 30초)
const RETRY_MIN_MS = 2000;
const RETRY_MAX_MS = 30_000;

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

interface StreamHandlers {
   // 새 알림이 왔을 때
   onNotification: (notification: NotificationData) => void;
   // 연결이 끊겼다가 다시 맺어졌을 때. 끊긴 동안 놓친 알림을 보충하려고 목록·읽지 않음 여부를 다시 확인하는 데 쓴다.
   onResync: () => void;
}

// 알림 실시간 구독. 이 훅을 쓰는 동안(로그인한 사용자의 헤더가 떠 있는 동안) 연결을 유지한다.
// - 연결이 끊기면(유효시간 만료, 네트워크 오류) 다시 맺고, 다시 맺어지면 onResync로 놓친 알림을 보충하게 한다.
// - 로그인 시간이 지나 401이 오면 다시 시도하지 않는다. (apiClient가 이미 로그아웃과 안내를 처리하고, 그러면 이 훅도 내려간다.)
//   토큰 재발급은 연동하지 않았으므로, 토큰이 만료된 뒤의 재연결은 로그아웃으로 이어진다.
// - 화면에서 내려가면(로그아웃, 계정 전환) 연결을 끊는다.
export function useNotificationStream({ onNotification, onResync }: StreamHandlers) {
   // 핸들러가 바뀌어도 연결을 다시 맺지 않게, 최신 핸들러를 ref로 들고 있는다.
   const handlersRef = useRef({ onNotification, onResync });
   useEffect(() => {
      handlersRef.current = { onNotification, onResync };
   });

   useEffect(() => {
      const controller = new AbortController();
      const { signal } = controller;

      async function run() {
         let failures = 0;
         // 연결이 끊겼던 적이 있어서, 다시 맺어지면 놓친 알림을 보충해야 하는지
         let needsResync = false;

         while (!signal.aborted) {
            let waitMs = RECONNECT_AFTER_CLOSE_MS;
            try {
               const res = await apiStream(CONNECT_PATH, { signal });
               if (!res.body) throw new ApiError('UNKNOWN', '알림 연결을 열지 못했어요');

               failures = 0;
               if (needsResync) handlersRef.current.onResync();
               needsResync = false;

               await readSse(res.body, (message) => {
                  // 'connect'는 연결 확인용이라 쓰지 않는다.
                  if (message.event !== 'notification') return;
                  try {
                     const notification = toNotification(
                        JSON.parse(message.data) as NotificationRaw,
                     );
                     handlersRef.current.onNotification(notification);
                  } catch {
                     // 읽을 수 없는 이벤트는 건너뛴다.
                  }
               });
               // 서버가 연결을 닫았다. 다시 맺는 사이에 온 알림이 있을 수 있어서 보충한다.
               needsResync = true;
            } catch (error) {
               if (signal.aborted) return;
               // 로그인이 풀렸거나(401) 권한이 없거나(403) 서버 주소가 없으면 다시 시도해도 같다.
               if (
                  error instanceof ApiError &&
                  (error.status === 401 || error.status === 403 || error.code === 'API_URL_MISSING')
               ) {
                  return;
               }
               needsResync = true;
               failures += 1;
               waitMs = Math.min(RETRY_MIN_MS * 2 ** (failures - 1), RETRY_MAX_MS);
            }

            await sleep(waitMs, signal);
         }
      }

      void run();

      return () => controller.abort();
   }, []);
}

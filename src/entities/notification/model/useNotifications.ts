import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, isUnauthorizedError, toApiError } from '@/shared/lib/apiClient';
import { fetchHasUnreadNotification, getNotifications } from '../api/getNotifications';
import { deleteNotifications, markNotificationRead } from '../api/updateNotifications';
import type { NotificationData } from '../types';
import { useNotificationEvent, useNotificationResync } from './useNotificationEvent';

// 목록을 불러온 기록. request는 이 기록을 만든 요청 번호이고, 지금 요청 번호와 같을 때만 "이번에 받은 결과"이다.
// items는 마지막으로 성공해서 받은 목록이다. 이번 조회가 실패해도(message가 있어도) 지우지 않는다.
// 오류와 마지막 성공 목록을 분리해 두어야, 조회가 실패했을 때 읽지 않음 표시(빨간 점)가 옛 값으로 되돌아가지 않는다.
interface Loaded {
   request: number;
   items: NotificationData[] | null;
   message: string | null;
}

// 목록이 없을 때 매번 새 배열을 만들지 않게 하는 빈 배열 (useCallback 의존성이 매 렌더링 바뀌는 것을 막는다.)
const NO_ITEMS: NotificationData[] = [];

// 최신순으로 되돌려 놓는다. (삭제에 실패해 항목을 되살릴 때 원래 자리로 돌아가게 한다.) 읽을 수 없는 시각은 가장 오래된 것으로 본다.
const time = (item: NotificationData) => {
   const value = Date.parse(item.createdAt);
   return Number.isNaN(value) ? -Infinity : value;
};
const byNewest = (a: NotificationData, b: NotificationData) => time(b) - time(a);

// 알림의 "지금 내용"을 구분하는 값. 서버는 같은 글의 댓글·좋아요 알림을 새로 만들지 않고 기존 알림을 갱신해서("OO님 외 N명이 …")
// 같은 id로 다시 내려준다. 그래서 읽음·삭제를 기억할 때 id만 쓰면 갱신된 알림까지 읽음으로 덮거나 숨기게 된다.
// 시각이나 문구가 달라지면 다른 내용으로 보고 서버 값을 그대로 따른다.
const versionOf = (item: NotificationData) =>
   JSON.stringify([item.id, item.createdAt, item.message]);

// 실패했을 때 사용자에게 보여 줄 문구. 로그인 시간이 지난 경우는 apiClient가 이미 안내했으므로 null이다.
function failureMessage(error: unknown): string | null {
   return isUnauthorizedError(error) ? null : toApiError(error).message;
}

// 헤더의 알림. 벨의 빨간 점은 목록을 받지 않고도 "읽지 않은 알림이 있는지"로 정하고, 목록은 드롭다운을 열 때 받는다.
// 알림은 서버가 일정 기간 뒤 지우므로 페이지를 나누지 않고 한 번에 받는다.
// 삭제는 먼저 화면에서 지우고(낙관적), 서버가 실패하면 되돌린다.
export function useNotifications() {
   // 목록을 받으라고 요청한 횟수. 0이면 아직 한 번도 열지 않은 것이다. (열 때, 다시 시도할 때 올라간다.)
   const [request, setRequest] = useState(0);
   const [loaded, setLoaded] = useState<Loaded | null>(null);
   // 목록을 받기 전의 "읽지 않은 알림이 있는지" (GET /notification/exists)
   const [existsUnread, setExistsUnread] = useState(false);
   // 실시간으로 새 알림이 온 뒤 아직 드롭다운을 열었다 닫지 않았는지. 목록에 반영되기 전에도(목록을 받는 중이었거나 아직 열지 않았을 때) 점이 뜨게 한다.
   // 드롭다운을 닫을 때(읽음 처리) 풀린다. 열 때마다 목록을 다시 받으므로 그때 새 알림이 목록에 들어온다.
   const [pendingUnread, setPendingUnread] = useState(false);
   // 같은 알림의 삭제 요청이 두 번 가지 않게 하는 동기 가드
   const deletingRef = useRef(new Set<string>());
   // 이 화면에서 읽음으로 바꾼 알림(versionOf). 읽음 처리 전에 시작된 목록 응답이 늦게 도착해도 읽은 알림이 다시 신규로 보이지 않게,
   // 목록을 저장할 때 같은 내용이면 읽음으로 덮어쓴다. (갱신된 알림은 내용이 달라서 서버 값대로 다시 신규가 된다.)
   const readVersionsRef = useRef(new Set<string>());
   // 이 화면에서 지운 알림(versionOf). 지우기 전에 시작된 목록 응답이 늦게 도착해도 지운 알림이 다시 나타나지 않게, 목록을 저장할 때 같은 내용은 뺀다.
   // (지우기에 실패해 되살릴 때는 여기서도 뺀다.)
   const removedVersionsRef = useRef(new Set<string>());
   // "읽지 않은 알림이 있는지" 확인 요청의 번호. 확인이 겹쳤을 때 가장 마지막 요청의 결과만 반영한다.
   const existsRequestRef = useRef(0);

   // 읽지 않은 알림이 있는지 서버에 물어 점의 기준을 맞춘다. 점만 정하는 확인이라, 실패해도 알리지 않고 그대로 둔다.
   // 먼저 보낸 확인의 응답이 늦게 도착해서, 나중에 보낸 확인의 결과를 덮어쓰지 않게 한다.
   const checkExists = useCallback(() => {
      const requestNumber = ++existsRequestRef.current;
      fetchHasUnreadNotification()
         .then((value) => {
            if (requestNumber === existsRequestRef.current) setExistsUnread(value);
         })
         .catch(() => undefined);
   }, []);

   useEffect(() => {
      checkExists();
   }, [checkExists]);

   // 실시간 이벤트를 받으면 점을 켜고, 목록을 이미 연 적이 있으면 서버에서 목록을 다시 받는다.
   // 이벤트는 "새 알림이 왔다"는 신호로만 쓰고 내용은 쓰지 않는다. (내용은 권한이 적용된 조회 API로 받는다. 백엔드와 합의한 방식이다.)
   // 새로 받는 요청이 이전 요청을 대신하므로, 조회 중에 온 알림이 이전 응답에 가려 사라지지 않는다.
   // 목록을 아직 연 적이 없으면 점만 켜고, 열 때 받는 목록에 이 알림이 들어 있다.
   const handleNewNotification = useCallback(() => {
      setPendingUnread(true);
      setRequest((count) => (count > 0 ? count + 1 : count));
   }, []);

   // 실시간 연결이 (처음 또는 끊겼다가) 맺어지면, 맺어지기 전에 놓친 알림을 보충한다.
   // 읽지 않은 알림이 있는지 다시 확인하고, 목록을 이미 연 적이 있으면 목록도 다시 받는다.
   const handleResync = useCallback(() => {
      checkExists();
      setRequest((count) => (count > 0 ? count + 1 : count));
   }, [checkExists]);

   useNotificationEvent('notification', handleNewNotification);
   useNotificationResync(handleResync);

   useEffect(() => {
      if (request === 0) return;
      // 화면을 떠나거나 조건이 바뀌면 진행 중인 요청을 끊는다. (끊긴 요청의 결과와 오류는 쓰지 않는다.)
      const controller = new AbortController();

      getNotifications(controller.signal)
         .then((received) => {
            if (controller.signal.aborted) return;
            // 응답을 받기 전에 이 화면에서 지운 알림은 빼고, 읽음으로 바꾼 알림은 읽음으로 덮어쓴다.
            const items = received
               .filter((item) => !removedVersionsRef.current.has(versionOf(item)))
               .map((item) =>
                  item.isNew && readVersionsRef.current.has(versionOf(item))
                     ? { ...item, isNew: false }
                     : item,
               );
            setLoaded({ request, items, message: null });
         })
         .catch((error: unknown) => {
            // 실패해도 마지막으로 받은 목록은 남긴다.
            if (!controller.signal.aborted) {
               setLoaded((prev) => ({
                  request,
                  items: prev?.items ?? null,
                  message: toApiError(error).message,
               }));
            }
         });

      return () => {
         controller.abort();
      };
   }, [request]);

   const current = loaded?.request === request ? loaded : null;
   // 다시 받는 동안에는 이전에 받은 목록을 그대로 보여 준다. (열 때마다 깜빡이지 않게)
   const items = loaded?.items || NO_ITEMS;
   let status: 'idle' | 'loading' | 'ready' | 'error' = 'idle';
   if (request > 0) {
      if (current) status = current.message !== null ? 'error' : 'ready';
      else status = loaded?.items ? 'ready' : 'loading';
   }

   // 목록을 한 번이라도 받았으면 목록 기준이고, 아니면 exists 결과로 정한다.
   const hasList = loaded?.items != null;
   const unreadCount = hasList ? items.filter((item) => item.isNew).length : null;
   const hasUnread = (hasList ? (unreadCount ?? 0) > 0 : existsUnread) || pendingUnread;

   // 목록을 (다시) 받는다. 드롭다운을 열 때와 "다시 시도"에서 쓴다.
   const refresh = useCallback(() => setRequest((count) => count + 1), []);

   // 알림 하나를 지운다. 성공하면 null, 실패하면 보여 줄 문구를 돌려준다. (안내가 필요 없는 경우도 null이다.)
   const remove = useCallback(
      async (id: string): Promise<string | null> => {
         const target = items.find((item) => item.id === id);
         if (!target || deletingRef.current.has(id)) return null;

         deletingRef.current.add(id);
         removedVersionsRef.current.add(versionOf(target));
         setLoaded((prev) =>
            prev?.items ? { ...prev, items: prev.items.filter((item) => item.id !== id) } : prev,
         );
         try {
            await deleteNotifications([id]);
            return null;
         } catch (error) {
            // 이미 지워진 알림(다른 곳에서 지운 경우)이면 되살리지 않고 목록을 다시 받아 맞춘다.
            if (error instanceof ApiError && error.status === 404) {
               refresh();
            } else {
               // 되살리는 알림은 이후 목록 응답에서도 빼지 않는다.
               removedVersionsRef.current.delete(versionOf(target));
               // 삭제하는 사이에 목록을 다시 받아 이미 이 알림이 들어와 있으면 중복해서 되살리지 않는다.
               setLoaded((prev) =>
                  prev?.items && !prev.items.some((item) => item.id === target.id)
                     ? { ...prev, items: [...prev.items, target].sort(byNewest) }
                     : prev,
               );
            }
            return failureMessage(error);
         } finally {
            deletingRef.current.delete(id);
         }
      },
      [items, refresh],
   );

   // 알림을 모두 지운다. 받아 둔 목록 전체를 한 번에 지우고, 서버가 끝낸 뒤에 화면에서도 지운다.
   // 요청에 보낸 알림만 지운다. (요청하는 사이에 새로 받은 알림은 서버에 남아 있으므로 화면에도 남긴다.)
   // 성공하면 null, 실패하면 보여 줄 문구를 돌려준다.
   const removeAll = useCallback(async (): Promise<string | null> => {
      const ids = items.map((item) => item.id);
      try {
         await deleteNotifications(ids);
      } catch (error) {
         if (error instanceof ApiError && error.status === 404) refresh();
         return failureMessage(error);
      }
      const removed = new Set(items.map(versionOf));
      // 지우기 전에 시작된 목록 응답이 늦게 도착해도 지운 알림이 되살아나지 않게 기록해 둔다.
      for (const version of removed) removedVersionsRef.current.add(version);
      setLoaded((prev) =>
         prev?.items
            ? { ...prev, items: prev.items.filter((item) => !removed.has(versionOf(item))) }
            : prev,
      );
      return null;
   }, [items, refresh]);

   // 읽지 않은 알림을 모두 읽음으로 바꾼다. 화면은 바로 바꾸고, 서버는 하나씩만 읽음 처리를 받으므로 읽지 않은 것마다 요청을 보낸다.
   // 요청이 실패해도 사용자에게 알리지 않는다. (읽음으로 기록해 둔 것을 풀어서, 다음에 불러올 때 다시 신규로 보일 뿐이다.)
   const markAllRead = useCallback(() => {
      // 드롭다운을 닫는 것이 "새 알림을 봤다"는 뜻이다. (열 때 목록을 새로 받으므로 그 알림은 목록에 들어 있다.)
      setPendingUnread(false);

      const unread = items.filter((item) => item.isNew);
      if (unread.length === 0) return;

      for (const item of unread) readVersionsRef.current.add(versionOf(item));
      setLoaded((prev) =>
         prev?.items
            ? { ...prev, items: prev.items.map((item) => ({ ...item, isNew: false })) }
            : prev,
      );
      void Promise.allSettled(unread.map((item) => markNotificationRead(item.id))).then(
         (results) => {
            results.forEach((result, index) => {
               if (result.status === 'rejected') {
                  readVersionsRef.current.delete(versionOf(unread[index]));
               }
            });
         },
      );
   }, [items]);

   return {
      status,
      items,
      message: current?.message ?? null,
      hasUnread,
      // 목록을 받기 전에는 개수를 모른다. (점만 있는 상태)
      unreadCount,
      refresh,
      remove,
      removeAll,
      markAllRead,
   };
}

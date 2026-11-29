import { useEffect, useRef } from 'react';
import { subscribeStreamEvent, subscribeStreamResync } from './notificationStream';

// 알림 실시간 연결에서 이벤트 이름이 일치하는 이벤트를 받는다. 이 훅을 쓰는 동안 연결이 유지된다.
// 핸들러가 바뀌어도 다시 등록하지 않게, 최신 핸들러를 ref로 들고 있는다.
export function useNotificationEvent(event: string, handler: (data: string) => void) {
   const handlerRef = useRef(handler);
   useEffect(() => {
      handlerRef.current = handler;
   });

   useEffect(() => subscribeStreamEvent(event, (data) => handlerRef.current(data)), [event]);
}

// 실시간 연결이 (처음 또는 끊겼다가) 맺어졌을 때 호출한다. 맺어지기 전에 놓친 이벤트를 보충하는 데 쓴다.
export function useNotificationResync(handler: () => void) {
   const handlerRef = useRef(handler);
   useEffect(() => {
      handlerRef.current = handler;
   });

   useEffect(() => subscribeStreamResync(() => handlerRef.current()), []);
}

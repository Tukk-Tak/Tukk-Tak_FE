'use client';

import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { ToastCard } from './ToastCard';
import {
   BackgroundToastContext,
   ToastContext,
   type BackgroundToastApi,
   type BackgroundToastContent,
   type ToastAction,
   type ToastApi,
   type ToastTone,
} from './toastContext';

const DEFAULT_DURATION = 4000;
// 설명이나 버튼이 있으면 읽고 누를 시간이 더 필요하다.
const LONG_DURATION = 6000;
const MAX_TOASTS = 3;

interface ToastItem {
   id: number;
   // 같은 토스트인지 가리는 값 (종류 + 제목 + 설명)
   key: string;
   tone: ToastTone;
   title: string;
   description?: string;
   action?: ToastAction;
   duration: number;
   // 같은 토스트를 다시 띄운 횟수. 바뀌면 남은 시간을 처음부터 다시 센다.
   round: number;
}

interface TaskItem extends BackgroundToastContent {
   id: number;
   status: 'running' | 'success' | 'error';
}

// 일반 토스트(아래 가운데)와 백그라운드 토스트(오른쪽 위)를 띄운다. 루트 레이아웃에 한 번만 둔다.
// 둘 다 최대 3개까지 쌓고, 넘치면 오래된 것부터 닫는다.
export function ToastProvider({ children }: { children: ReactNode }) {
   const [toasts, setToasts] = useState<ToastItem[]>([]);
   const [tasks, setTasks] = useState<TaskItem[]>([]);
   const nextId = useRef(0);
   const nextTaskId = useRef(0);

   const close = useCallback((id: number) => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
   }, []);

   const show = useCallback<ToastApi['show']>((title, options = {}) => {
      const tone = options.tone ?? 'info';
      const { description, action } = options;
      const key = [tone, title, description ?? ''].join('\n');
      const duration =
         options.duration ?? (description || action ? LONG_DURATION : DEFAULT_DURATION);
      const id = nextId.current++;

      setToasts((prev) => {
         // 같은 문구가 이미 떠 있으면 하나로 합치고 시간을 다시 센다. (버튼은 새로 받은 것으로 바꾼다.)
         if (prev.some((toast) => toast.key === key)) {
            return prev.map((toast) =>
               toast.key === key ? { ...toast, action, duration, round: toast.round + 1 } : toast,
            );
         }
         const toast = { id, key, tone, title, description, action, duration, round: 0 };
         return [...prev, toast].slice(-MAX_TOASTS);
      });
   }, []);

   const closeTask = useCallback((id: number) => {
      setTasks((prev) => prev.filter((task) => task.id !== id));
   }, []);

   const background = useMemo<BackgroundToastApi>(() => {
      // 결과로 바꾼다. 닫혀 있었으면 다시 띄운다.
      const settle = (id: number, status: TaskItem['status'], content: BackgroundToastContent) =>
         setTasks((prev) => {
            const task = { id, status, ...content };
            return prev.some((item) => item.id === id)
               ? prev.map((item) => (item.id === id ? task : item))
               : [...prev, task].slice(-MAX_TOASTS);
         });

      return {
         start: (content) => {
            const id = nextTaskId.current++;
            setTasks((prev) =>
               [...prev, { id, status: 'running' as const, ...content }].slice(-MAX_TOASTS),
            );
            return id;
         },
         succeed: (id, content) => settle(id, 'success', content),
         fail: (id, content) => settle(id, 'error', content),
      };
   }, []);

   const api = useMemo<ToastApi>(() => ({ show }), [show]);

   return (
      <ToastContext.Provider value={api}>
         <BackgroundToastContext.Provider value={background}>
            {children}

            {/* 일반 토스트. 모달(z-50)보다 위에 떠야 모달 위에서도 보인다. 컨테이너는 클릭을 막지 않는다.
                좁은 화면에서는 토스트가 화면 폭을 거의 다 써서, 오른쪽 아래 도우미 버튼 위로 올려 띄운다. */}
            <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-4 sm:bottom-6">
               {toasts.map((toast) => (
                  <div key={toast.id} className="w-full max-w-md">
                     <ToastCard
                        tone={toast.tone}
                        title={toast.title}
                        description={toast.description}
                        action={toast.action}
                        timer={{ duration: toast.duration, round: toast.round }}
                        onClose={() => close(toast.id)}
                     />
                  </div>
               ))}
            </div>

            {/* 백그라운드 토스트. 헤더 바로 아래 오른쪽에 둔다.
                진행 중에서 결과로 바뀌면 새로 그려서(key) 결과를 다시 읽어 준다. 결과는 일반 토스트처럼 시간이 지나면 닫힌다. */}
            <div className="pointer-events-none fixed inset-x-4 top-[calc(var(--header-height)+0.75rem)] z-[60] flex flex-col gap-2 sm:inset-x-auto sm:right-6 sm:w-96">
               {tasks.map((task) => (
                  <ToastCard
                     key={`${task.id}-${task.status}`}
                     tone={task.status === 'running' ? 'progress' : task.status}
                     title={task.title}
                     description={task.description}
                     action={task.action}
                     timer={
                        task.status === 'running'
                           ? undefined
                           : { duration: LONG_DURATION, round: 0 }
                     }
                     onClose={() => closeTask(task.id)}
                  />
               ))}
            </div>
         </BackgroundToastContext.Provider>
      </ToastContext.Provider>
   );
}

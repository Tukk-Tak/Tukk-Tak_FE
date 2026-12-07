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

// 백그라운드 토스트가 3개를 넘으면 끝난(완료·실패) 것부터 오래된 순으로 닫는다.
// 진행 중인 토스트는 작업이 아직 도는 중이라 닫지 않는다. 모두 진행 중이면 잠시 3개를 넘겨 보여 준다.
function trimTasks(tasks: TaskItem[]): TaskItem[] {
   let excess = tasks.length - MAX_TOASTS;
   if (excess <= 0) return tasks;
   return tasks.filter((task) => {
      if (excess > 0 && task.status !== 'running') {
         excess -= 1;
         return false;
      }
      return true;
   });
}

// 일반 토스트(아래 가운데)와 백그라운드 토스트(오른쪽 아래)를 띄운다. 루트 레이아웃에 한 번만 둔다.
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
      // 제목·설명에 줄바꿈이 들어가도 경계가 섞이지 않게 목록째 문자열로 만든다.
      const key = JSON.stringify([tone, title, description ?? '']);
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
               : trimTasks([...prev, task]);
         });

      return {
         start: (content) => {
            const id = nextTaskId.current++;
            setTasks((prev) =>
               trimTasks([...prev, { id, status: 'running' as const, ...content }]),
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

            {/* 토스트 자리. 모달(z-50)보다 위에 떠야 모달 위에서도 보인다. 컨테이너는 클릭을 막지 않는다.
                - 좁은 화면: 한 줄로 쌓는다. 백그라운드 토스트가 일반 토스트 바로 위에 오고, 일반 토스트가 없으면 그 자리로 내려온다.
                  토스트가 화면 폭을 거의 다 써서, 오른쪽 아래 도우미 버튼 위로 올려 띄운다.
                  도우미 창이 열려 있으면(html의 data-faq-open) 그 자리가 창의 아래쪽 버튼과 겹쳐서, 화면 맨 아래로 내리고 도우미 버튼 자리만큼 오른쪽을 비운다.
                - 넓은 화면: 일반 토스트는 아래 가운데, 백그라운드 토스트는 오른쪽 아래 도우미 버튼 바로 위에 따로 띄운다. */}
            <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-4 max-sm:in-data-[faq-open]:bottom-2 max-sm:in-data-[faq-open]:pr-20 sm:bottom-6">
               {/* 백그라운드 토스트. 진행 중에서 결과로 바뀌면 새로 그려서(key) 결과를 다시 읽어 준다. 결과는 시간이 지나면 닫힌다.
                   도우미 창이 열려 있으면(FaqWidget이 html에 data-faq-open을 붙인다) 창을 가리지 않게 창 왼쪽으로 비켜 띄운다.
                   (창 너비 22.5rem + 오른쪽 여백 1.5rem + 간격 0.75rem. 창 옆에 놓을 자리가 있는 lg부터만 비킨다.) */}
               {tasks.length > 0 && (
                  <div className="flex w-full max-w-md flex-col gap-2 sm:fixed sm:right-6 sm:bottom-24 sm:w-96 sm:max-w-none lg:in-data-[faq-open]:right-[24.75rem]">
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
               )}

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
         </BackgroundToastContext.Provider>
      </ToastContext.Provider>
   );
}

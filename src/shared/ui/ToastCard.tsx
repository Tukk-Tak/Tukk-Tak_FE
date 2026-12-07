'use client';

import { Bell, Check, LoaderCircle, TriangleAlert, X } from 'lucide-react';
import Link from 'next/link';
import type { ToastAction, ToastTone } from './toastContext';

// progress: 백그라운드 작업이 진행 중인 토스트
export type ToastCardTone = ToastTone | 'progress';

const TONE_STYLE: Record<ToastCardTone, { icon: React.ReactNode; circle: string; bar: string }> = {
   success: {
      icon: <Check className="size-4" strokeWidth={2.5} />,
      circle: 'bg-state-success/10 text-state-success',
      bar: 'bg-state-success',
   },
   error: {
      icon: <TriangleAlert className="size-4" />,
      circle: 'bg-state-error/10 text-state-error',
      bar: 'bg-state-error',
   },
   info: {
      icon: <Bell className="size-4" />,
      circle: 'bg-brand-orange-light text-brand-orange',
      bar: 'bg-brand-orange',
   },
   progress: {
      icon: <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />,
      circle: 'bg-brand-orange-light text-brand-orange',
      bar: 'bg-brand-orange',
   },
};

interface ToastCardProps {
   tone: ToastCardTone;
   title: string;
   description?: string;
   action?: ToastAction;
   // 저절로 닫히는 토스트의 시간. round가 바뀌면(같은 토스트를 다시 띄움) 처음부터 다시 센다. 없으면 저절로 닫히지 않는다.
   timer?: { duration: number; round: number };
   onClose: () => void;
}

// 토스트 한 장. 일반 토스트와 백그라운드 토스트가 함께 쓴다.
// 남은 시간은 아래 막대가 줄어드는 애니메이션으로 센다. 애니메이션이 끝나면 닫히므로,
// - 마우스를 올리거나 안의 버튼에 포커스가 있으면 막대가 멈추고(진하게 보임) 닫히지 않는다.
// - 모션 줄이기 설정에서는 애니메이션이 없어서 저절로 닫히지 않는다. (닫기 버튼으로 닫는다.)
export function ToastCard({ tone, title, description, action, timer, onClose }: ToastCardProps) {
   const style = TONE_STYLE[tone];
   const runAction = () => {
      action?.onClick?.();
      onClose();
   };
   const actionClass =
      'mt-1.5 w-fit cursor-pointer text-sm font-bold text-brand-orange hover:underline';

   return (
      // 실패는 바로 읽어 주고(alert), 성공·알림·진행은 하던 말이 끝난 뒤에 읽어 준다(status).
      <div
         role={tone === 'error' ? 'alert' : 'status'}
         className="group pointer-events-auto relative w-full overflow-hidden rounded-xl border border-brand-line bg-white shadow-card"
      >
         <div className="flex items-start gap-3 py-3 pr-3 pl-4">
            <span
               aria-hidden
               className={`flex size-8 shrink-0 items-center justify-center rounded-full ${style.circle}`}
            >
               {style.icon}
            </span>
            {/* 한 줄이면 아이콘과 세로 가운데가 맞도록 최소 높이를 아이콘과 같게 둔다. */}
            <div className="flex min-h-8 min-w-0 flex-1 flex-col justify-center">
               <p className="text-sm font-bold break-keep whitespace-pre-line text-black">
                  {title}
               </p>
               {description && (
                  <p className="mt-0.5 text-xs break-keep whitespace-pre-line text-black/50">
                     {description}
                  </p>
               )}
               {action &&
                  (action.href ? (
                     <Link href={action.href} onClick={runAction} className={actionClass}>
                        {action.label}
                     </Link>
                  ) : (
                     <button type="button" onClick={runAction} className={actionClass}>
                        {action.label}
                     </button>
                  ))}
            </div>
            <button
               type="button"
               aria-label="알림 닫기"
               onClick={onClose}
               className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-black/40 hover:text-black"
            >
               <X aria-hidden className="size-4" />
            </button>
         </div>

         {timer && (
            <span
               key={timer.round}
               aria-hidden
               onAnimationEnd={(event) => {
                  if (event.target === event.currentTarget) onClose();
               }}
               style={{ animationDuration: `${timer.duration}ms` }}
               className={`absolute inset-x-0 bottom-0 h-1 origin-left animate-toast-timer opacity-30 transition-opacity group-focus-within:opacity-100 group-focus-within:[animation-play-state:paused] group-hover:opacity-100 group-hover:[animation-play-state:paused] motion-reduce:animate-none ${style.bar}`}
            />
         )}
         {tone === 'progress' && (
            // 진행 중을 나타내는 흐르는 막대. 모션 줄이기 설정에서는 가운데에 멈춰 있다.
            <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 overflow-hidden">
               <span
                  className={`block h-full w-2/5 translate-x-3/4 animate-toast-progress motion-reduce:animate-none ${style.bar}`}
               />
            </span>
         )}
      </div>
   );
}

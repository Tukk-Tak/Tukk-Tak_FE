import type { ComponentPropsWithoutRef, ReactNode } from 'react';

// 대화에 쓰는 모양들. 처음 화면, 답변 화면, 문의 방법 화면이 함께 쓴다.

// 도우미의 말풍선. 서버 답변의 줄바꿈을 그대로 보여 준다.
export function BotBubble({ children }: { children: ReactNode }) {
   return (
      <div className="w-fit max-w-[85%] rounded-2xl rounded-tl-md bg-brand-orange-light px-4 py-3 text-sm leading-6 break-keep whitespace-pre-line text-brand-brown">
         {children}
      </div>
   );
}

// 고른 질문 (사용자의 말풍선)
export function UserBubble({ children }: { children: ReactNode }) {
   return (
      <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-tr-md bg-brand-orange px-4 py-3 text-sm break-keep text-white">
         {children}
      </p>
   );
}

export const CHIP_CLASS =
   'cursor-pointer rounded-full border border-brand-line bg-white px-4 py-2 text-sm text-brand-brown transition-colors hover:border-brand-orange hover:bg-brand-orange-light/40 disabled:cursor-not-allowed disabled:opacity-50';

export function Chip({ className = '', ...props }: ComponentPropsWithoutRef<'button'>) {
   return <button type="button" className={`${CHIP_CLASS} ${className}`} {...props} />;
}

import type { ReactNode } from 'react';

interface PaymentStatusProps {
   title: string;
   message?: string;
   // 아래에 놓는 버튼들
   children?: ReactNode;
}

// 결제 복귀 화면의 공용 모양. 가운데에 제목과 안내, 다음 행동을 보여 준다.
export function PaymentStatus({ title, message, children }: PaymentStatusProps) {
   return (
      <section className="mx-auto flex w-full max-w-md flex-col items-center px-[4%] py-24 text-center">
         <h1 className="text-2xl font-bold break-keep text-black">{title}</h1>
         {message && (
            <p className="mt-3 text-sm break-keep whitespace-pre-line text-black/60">{message}</p>
         )}
         {children && <div className="mt-8 flex flex-wrap justify-center gap-3">{children}</div>}
      </section>
   );
}

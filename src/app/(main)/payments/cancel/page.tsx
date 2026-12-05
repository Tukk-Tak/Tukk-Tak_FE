// ⚠️ 이 파일에는 상태 관리나 API 호출 로직을 직접 작성하지 않습니다. 조립만 합니다.
// 결제창에서 결제를 취소하고 돌아오는 주소
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ScrollArea } from '@/shared/ui/ScrollArea';
import { PaymentCanceled } from '@/widgets/payment-result';

export const metadata: Metadata = {
   title: '결제 취소 | 뚝딱',
   // 결제 정보가 붙는 주소라 검색에 노출하지 않고, 다른 사이트로 주소가 넘어가지 않게 한다.
   robots: { index: false },
   referrer: 'no-referrer',
};

export default function PaymentCancelPage() {
   return (
      <main className="relative h-full bg-white">
         <ScrollArea className="h-full">
            {/* 주소의 주문번호를 읽는 화면이라 Suspense가 필요하다. */}
            <Suspense>
               <PaymentCanceled />
            </Suspense>
         </ScrollArea>
      </main>
   );
}

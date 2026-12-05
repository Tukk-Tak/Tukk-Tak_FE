// ⚠️ 이 파일에는 상태 관리나 API 호출 로직을 직접 작성하지 않습니다. 조립만 합니다.
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { MypagePageHeader } from '@/widgets/mypage-layout';
import { PaymentsSkeleton, PaymentsView } from '@/widgets/mypage-payments';

export const metadata: Metadata = {
   title: '결제 내역 | 뚝딱',
};

export default function MypagePaymentsPage() {
   return (
      <>
         <MypagePageHeader
            eyebrow="PAYMENTS"
            title="결제 내역"
            description="현재 플랜과 이전 결제 기록을 확인하세요."
         />
         {/* 주소의 페이지 번호(useSearchParams)를 읽는 컴포넌트는 Suspense로 감싸야 한다. */}
         <Suspense fallback={<PaymentsSkeleton />}>
            <PaymentsView />
         </Suspense>
      </>
   );
}

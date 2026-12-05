'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { clearPendingOrder } from '@/features/plan-checkout';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { PaymentCanceled } from './PaymentCanceled';
import { PaymentStatus } from './PaymentStatus';

// 주소의 message는 누구나 지어낼 수 있어서 화면에 옮기지 않고, 아는 코드만 정해 둔 문구로 바꾼다.
const MESSAGES: Record<string, string> = {
   REJECT_CARD_COMPANY:
      '카드사에서 결제를 승인하지 않았어요.\n다른 카드로 시도하거나 카드사에 문의해주세요',
};
const DEFAULT_MESSAGE = '잠시 후 다시 시도하거나 다른 결제수단을 이용해주세요';

function FailedNotice({ code, orderId }: { code: string | null; orderId: string | null }) {
   useEffect(() => {
      if (orderId) clearPendingOrder(orderId);
   }, [orderId]);

   return (
      <div role="alert">
         <PaymentStatus
            title="결제가 완료되지 않았어요"
            message={(code && Object.hasOwn(MESSAGES, code) && MESSAGES[code]) || DEFAULT_MESSAGE}
         >
            <ButtonLink href="/pricing" size="form" variant="outline">
               요금제로 돌아가기
            </ButtonLink>
         </PaymentStatus>
      </div>
   );
}

// 결제창에서 실패로 돌아온 화면. 구매자가 스스로 그만둔 것은 취소로 본다.
export function PaymentFailed() {
   const params = useSearchParams();
   const code = params.get('code');
   if (code === 'PAY_PROCESS_CANCELED') return <PaymentCanceled />;
   return <FailedNotice code={code} orderId={params.get('orderId')} />;
}

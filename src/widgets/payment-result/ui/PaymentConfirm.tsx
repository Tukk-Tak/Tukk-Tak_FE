'use client';

import { Button } from '@/shared/ui/Button';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { useConfirmPayment } from '../model/useConfirmPayment';
import { PaymentChecking } from './PaymentChecking';
import { PaymentStatus } from './PaymentStatus';

// 결제창에서 성공으로 돌아온 화면. 승인을 요청하고, 끝나면 결제 내역으로 옮겨 간다.
export function PaymentConfirm() {
   const { failure, retry } = useConfirmPayment();

   if (!failure) return <PaymentChecking />;

   return (
      <div role="alert">
         <PaymentStatus
            title={
               failure.kind === 'retry' ? '결제를 확인하지 못했어요' : '결제가 완료되지 않았어요'
            }
            message={failure.message}
         >
            {failure.kind === 'retry' && (
               <Button size="form" onClick={retry}>
                  다시 확인
               </Button>
            )}
            {failure.kind === 'contact' ? (
               <ButtonLink href="/" size="form" variant="outline">
                  메인으로 가기
               </ButtonLink>
            ) : (
               <ButtonLink href="/pricing" size="form" variant="outline">
                  요금제로 돌아가기
               </ButtonLink>
            )}
         </PaymentStatus>
      </div>
   );
}

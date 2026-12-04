import { PaymentStatus } from './PaymentStatus';

export function PaymentChecking() {
   return (
      <div role="status">
         <PaymentStatus
            title="결제를 확인하고 있어요"
            message="창을 닫지 말고 잠시만 기다려주세요"
         />
      </div>
   );
}

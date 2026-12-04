import type { PaidPlanName } from '@/shared/config/plans';

// 결제 내역의 한 줄
export interface PaymentRecord {
   orderId: string;
   // 서버가 준 값 그대로다. 화면에 보일 이름은 labels가 정한다.
   method: string;
   status: string;
   planName: PaidPlanName;
   months: number;
   amount: number;
   // 아래 셋은 완료되지 않은 결제라면 없을 수 있다.
   startDate: string | null;
   endDate: string | null;
   paidAt: string | null;
}

export interface PaymentPage {
   items: PaymentRecord[];
   totalCount: number;
   totalPages: number;
}

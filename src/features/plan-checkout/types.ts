import type { PaidPlanName } from '@/shared/config/plans';

export type PaymentMethod = 'TOSS' | 'KAKAOPAY';

// 결제 전에 서버가 계산해 주는 금액과 이용 기간
export interface PaymentQuote {
   planName: PaidPlanName;
   months: number;
   monthlyPrice: number;
   amount: number;
   // YYYY-MM-DD. 종료일은 그날까지 이용할 수 있는 마지막 날이다.
   startDate: string;
   endDate: string;
}

// 결제 준비 결과. 결제창을 여는 데 필요한 값이다.
export type PreparedPayment = {
   orderId: string;
   orderName: string;
   amount: number;
} & ({ method: 'TOSS' } | { method: 'KAKAOPAY'; redirectPcUrl: string; redirectMobileUrl: string });

// 결제 승인 요청. 결제창에서 돌아올 때 받은 값이다.
export type ConfirmPayload =
   | { method: 'TOSS'; orderId: string; paymentKey: string; amount: number }
   | { method: 'KAKAOPAY'; orderId: string; pgToken: string };

// 승인이 끝난 결제
export interface ConfirmedPayment {
   orderId: string;
   planName: PaidPlanName;
   months: number;
   amount: number;
   startDate: string;
   endDate: string;
}

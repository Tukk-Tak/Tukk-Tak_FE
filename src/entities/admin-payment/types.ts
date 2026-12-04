import type { PaidPlanName } from '@/shared/config/plans';

// 환불과 취소는 없어서 결제 상태는 두 가지이다.
export type PaymentStatus = 'COMPLETED' | 'FAILED';

// 관리자 결제 목록의 한 줄
export interface AdminPayment {
   id: number;
   paidAt: string; // 'YYYY-MM-DDTHH:mm' (한국 시간)
   memberNickname: string; // 닉네임(사업장명)
   plan: PaidPlanName;
   amount: number; // 원
   method: 'TOSS' | 'KAKAOPAY';
   status: PaymentStatus;
}

export interface AdminPaymentPage {
   items: AdminPayment[];
   totalCount: number;
}

export interface AdminPaymentSummary {
   totalRevenue: number; // 누적 총 매출
   monthRevenue: number; // 이번 달 매출
   month: string; // 이번 달 'YYYY-MM'
}

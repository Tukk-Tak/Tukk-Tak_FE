import type { PaidPlanName } from '@/shared/config/plans';

// PAID, CANCELED는 실제 응답에서 확인했다.
// TODO: FAILED는 명세에 없어 화면 기준으로 가정했으니, 백엔드 답변에 맞춘다.
export type PaymentStatus = 'PAID' | 'FAILED' | 'CANCELED';
export type PaymentMethod = 'TOSS' | 'KAKAOPAY';

// 관리자 결제 목록의 한 줄. 서버가 낯선 값을 주면 null이고, 화면에는 "-"로 보인다.
export interface AdminPayment {
   orderId: string;
   paidAt: string; // 'YYYY-MM-DDTHH:mm' (한국 시간)
   memberNickname: string; // 닉네임(사업장명)
   plan: PaidPlanName | null;
   amount: number; // 원
   method: PaymentMethod | null;
   status: PaymentStatus | null;
}

export interface AdminPaymentPage {
   items: AdminPayment[];
   totalCount: number;
   totalPages: number;
}

export interface AdminPaymentSummary {
   totalRevenue: number; // 누적 총 매출
   monthRevenue: number; // 이번 달 매출
   month: string; // 기준 달 'YYYY-MM'
}

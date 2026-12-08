import type { PlanName } from '@/shared/config/plans';

// 값이 null인 항목은 서버가 아는 값을 주지 않은 것이다. 화면에는 "-"로 보여 준다.
// 사업자 인증 상태: 인증한 적 없음 / 승인 / 반려 / 확인 중 오류
export type BusinessStatus = 'NONE' | 'APPROVED' | 'REJECTED' | 'ERROR';

// 관리자 회원 목록의 한 줄
export interface AdminMember {
   id: number;
   nickname: string; // 닉네임(사업장명)
   name: string;
   email: string;
   authProvider: 'LOCAL' | 'GOOGLE' | null;
   joinedAt: string; // 'YYYY-MM-DD'
   plan: PlanName | null; // 지금 쓰는 플랜
   withdrawn: boolean; // 탈퇴 회원 (정보는 1년까지 보관)
   businessStatus: BusinessStatus | null;
}

export interface AdminMemberPage {
   items: AdminMember[];
   totalCount: number; // 검색 조건에 맞는 전체 회원 수
   totalPages: number;
}

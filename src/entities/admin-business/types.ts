export type VerificationStatus = 'APPROVED' | 'REJECTED' | 'ERROR';
// 불일치 / 폐업 / 국세청 장애. 승인 건에는 없다.
export type VerificationFailReason = 'MISMATCH' | 'CLOSED' | 'API_ERROR';

// 사업자 인증 내역의 한 줄. 서버가 낯선 값을 주면 null이고, 화면에는 "-"로 보인다.
export interface BusinessVerification {
   id: number;
   nickname: string; // 닉네임(사업장명)
   name: string; // 회원 이름
   businessNumber: string; // 관리자에게는 마스킹 없이 전체 번호가 온다
   ceoName: string; // 반려·오류 건에는 없어서 빈 문자열
   status: VerificationStatus | null;
   failReason: VerificationFailReason | null;
   verifiedAt: string; // 승인은 인증 시각, 반려·오류는 시도 시각 'YYYY-MM-DDTHH:mm:ss'
}

// 탭에 쓰는 상태별 건수. total은 승인 + 반려 + 오류이다.
export interface VerificationCounts {
   total: number;
   approved: number;
   rejected: number;
   error: number;
}

export interface BusinessVerificationPage {
   items: BusinessVerification[];
   totalPages: number;
   counts: VerificationCounts;
}

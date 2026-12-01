import { ApiError, apiFetch } from '@/shared/lib/apiClient';
import type { MemberBusiness } from '../types';
import { toMemberBusiness } from './getMyProfile';

// 사업자 인증/수정 API가 돌려주는 에러 코드 중 화면이 따로 다루는 것
export const BUSINESS_VERIFY_ERROR = {
   // 지금 인증된 사업자번호와 같은 번호로 다시 요청했다 (409). 오류가 아니라 "바뀐 것이 없다"는 뜻이다.
   ALREADY_VERIFIED: 'MEMBER-BUSINESS-ALREADY-VERIFIED',
} as const;

export interface VerifyBusinessInput {
   // "123-45-67890"처럼 하이픈을 맞춰서 보낸다.
   businessNumber: string;
   // 'YYYY-MM-DD'
   openDate: string;
}

// 사업자 인증/수정 POST /members/me/business/verify (Bearer 토큰)
// 최초 인증과 수정을 이 API 하나로 처리한다. 대표자명은 회원 이름과 같아야 해서 요청에 보내지 않는다.
// 성공하면 인증된 사업자 정보가 돌아온다. (사업자번호는 숫자 10자리)
// 실패하면 서버 message를 그대로 보여 준다. (가입 화면용 /auth/business/verify와는 다른 API다.)
// - 400 COMMON-VALIDATION-ERROR: 번호 형식, 개업일 누락, 미래 개업일 (화면이 먼저 막지만 서버가 다시 확인한다.)
// - 400 MEMBER-BUSINESS-MISMATCH: 국세청 정보와 불일치 / 400 MEMBER-BUSINESS-CLOSED: 폐업한 사업자
// - 409 MEMBER-BUSINESS-ALREADY-VERIFIED: 이미 내 현재 사업자번호 / 409 MEMBER-BUSINESS-ALREADY-USED: 다른 회원이 인증한 번호
// - 429 MEMBER-BUSINESS-VERIFY-LIMIT-EXCEEDED: 10분에 10회 초과 / 503 MEMBER-BUSINESS-VERIFY-UNAVAILABLE: 국세청 장애
// - 401: 토큰 없음·만료 (apiClient가 처리)
// 수정 중에 인증이 실패해도 서버의 기존 인증은 그대로 유지된다.
export async function verifyMyBusiness(input: VerifyBusinessInput): Promise<MemberBusiness> {
   const data = await apiFetch<unknown>('/members/me/business/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ businessNumber: input.businessNumber, openDate: input.openDate }),
   });

   // 사업자번호가 없으면 인증 결과를 화면에 보여 줄 수 없으므로 실패로 알린다.
   const business = toMemberBusiness(data);
   if (!business) {
      throw new ApiError('UNKNOWN', '사업자 인증 처리 중 오류가 발생했어요. 다시 시도해주세요');
   }
   return business;
}

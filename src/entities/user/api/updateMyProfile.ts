import { apiFetch } from '@/shared/lib/apiClient';

// 회원 정보 수정 API가 돌려주는 에러 코드 중 화면이 입력 칸을 정할 때 쓰는 것
export const PROFILE_UPDATE_ERROR = {
   // 다른 회원이 쓰는 닉네임 (409)
   NICKNAME_ALREADY_USED: 'MEMBER-NICKNAME-ALREADY-USED',
} as const;

// 수정할 수 있는 항목. 이름과 이메일은 바꿀 수 없고, 개인정보 이용 동의는 필수라서 보내지 않는다.
export interface UpdateProfileInput {
   nickname: string;
   // 개인 전화번호(필수). "010-9999-8888"처럼 하이픈을 맞춰서 보낸다.
   phone: string;
   // 업장 전화번호·주소는 선택이다. 비우면 null을 보낸다.
   businessPhone: string | null;
   address: string | null;
   aiUsageAgreed: boolean;
}

// 회원 정보 수정 PATCH /members/me (Bearer 토큰)
// 성공하면 수정된 회원 정보 전체가 돌아오지만, 화면은 닉네임만 쓴다. (세션의 사용자 이름을 맞추려는 것이고, 나머지는 조회 화면이 다시 불러온다.)
// 실패하면 서버 message를 그대로 보여 준다.
// - 400 COMMON-VALIDATION-ERROR: 닉네임 규칙, 전화번호 형식, 개인 전화번호 빈 값, 주소 255자 초과 (화면이 먼저 막지만 서버가 다시 확인한다.)
// - 409 MEMBER-NICKNAME-ALREADY-USED: 다른 회원이 쓰는 닉네임 / 401: 토큰 없음·만료(apiClient가 처리)
export async function updateMyProfile(input: UpdateProfileInput): Promise<{ nickname: string }> {
   const data = await apiFetch<{ nickname?: unknown } | null>('/members/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
   });

   return {
      nickname:
         typeof data?.nickname === 'string' && data.nickname ? data.nickname : input.nickname,
   };
}

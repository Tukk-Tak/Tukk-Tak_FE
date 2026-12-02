import { apiFetch } from '@/shared/lib/apiClient';

// 회원 탈퇴 API가 돌려주는 에러 코드 중 화면이 입력 칸을 정할 때 쓰는 것
export const WITHDRAWAL_ERROR = {
   // 비밀번호가 맞지 않음 (400)
   PASSWORD_MISMATCH: 'AUTH-CURRENT-PASSWORD-MISMATCH',
   // 다시 확인한 구글 계정이 내 계정과 다름 (400)
   GOOGLE_MISMATCH: 'AUTH-WITHDRAWAL-GOOGLE-MISMATCH',
   // 구글 토큰이 올바르지 않거나 만료됨 (401). 로그인 만료가 아니라 이 요청의 오류다.
   GOOGLE_TOKEN_INVALID: 'AUTH-GOOGLE-TOKEN-INVALID',
} as const;

// 본인 확인 정보. 이메일로 가입한 회원은 비밀번호, 구글로 가입한 회원은 구글에서 다시 확인해 받은 ID 토큰(credential)이다.
export type WithdrawInput = { password: string } | { credential: string };

// 회원 탈퇴 POST /members/me/withdrawal (Bearer 토큰)
// 개인정보를 1년간 보관하는 것에 동의해야 해서 retentionAgreed는 항상 true로 보낸다. (화면이 동의를 받은 뒤에만 부른다.)
// 성공하면 서버가 로그인을 무효화한다. 응답에는 data가 없고 안내 문구만 있다. (apiFetch는 data만 돌려줘서 성공 문구는 화면이 가지고 있다.)
// 실패하면 서버 message를 그대로 보여 준다.
// - 400 COMMON-VALIDATION-ERROR: 동의 누락, 비밀번호·토큰이 너무 김 / 400 AUTH-WITHDRAWAL-CONFIRM-REQUIRED: 본인 확인 정보 없음
// - 400 AUTH-CURRENT-PASSWORD-MISMATCH / 400 AUTH-WITHDRAWAL-GOOGLE-MISMATCH
// - 401 AUTH-GOOGLE-TOKEN-INVALID: 구글 토큰 오류 (로그인 만료가 아니라서 로그아웃하지 않는다.) / 401 COMMON-UNAUTHORIZED: 로그인 만료 (apiClient가 처리)
// - 404: 존재하지 않는 회원 / 429 AUTH-WITHDRAWAL-LOCKED: 비밀번호를 여러 번 틀려 잠김
export async function withdrawMember(input: WithdrawInput): Promise<void> {
   await apiFetch<null>('/members/me/withdrawal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...input, retentionAgreed: true }),
      keepSessionOnCodes: [WITHDRAWAL_ERROR.GOOGLE_TOKEN_INVALID],
   });
}

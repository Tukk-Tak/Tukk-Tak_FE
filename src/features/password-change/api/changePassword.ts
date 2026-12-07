import { apiFetch } from '@/shared/lib/apiClient';

export interface ChangePasswordInput {
   currentPassword: string;
   newPassword: string;
   newPasswordConfirm: string;
}

// 성공 응답의 안내 문구. 서버가 주는 문구와 같은 뜻이다. (apiFetch는 응답의 data만 돌려줘서, 성공 문구는 화면이 가지고 있다.)
export const PASSWORD_CHANGED_TITLE = '비밀번호가 변경되었어요';
export const PASSWORD_CHANGED_DESCRIPTION = '다시 로그인해주세요';

// 비밀번호 변경 PATCH /members/me/password (Bearer 토큰)
// 성공하면 서버가 이 계정의 기존 로그인(토큰)을 모두 무효화하고 리프레시 쿠키를 지운다. 그래서 호출한 쪽은 로그아웃하고 로그인 화면으로 보낸다.
// 쿠키 삭제를 브라우저가 받아들이려면 로그인·로그아웃처럼 쿠키를 함께 보내는 요청(withCredentials)이어야 한다.
// 실패하면 서버 message를 그대로 보여 준다.
// - 400 AUTH-CURRENT-PASSWORD-MISMATCH: 현재 비밀번호가 틀림 / AUTH-PASSWORD-SAME-AS-CURRENT: 새 비밀번호가 현재와 같음
//   AUTH-PASSWORD-CHANGE-SOCIAL-ACCOUNT: 구글 가입 회원(화면이 먼저 막는다) / COMMON-VALIDATION-ERROR: 형식 오류
// - 429 AUTH-PASSWORD-CHANGE-LOCKED: 현재 비밀번호를 5번 틀려서 15분간 잠김 (로그인은 따로라서 가능하다.)
// - 401: 토큰 없음·만료. apiClient가 로그아웃과 안내를 처리한다.
export async function changePassword(input: ChangePasswordInput): Promise<void> {
   await apiFetch<null>('/members/me/password', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
      withCredentials: true,
   });
}

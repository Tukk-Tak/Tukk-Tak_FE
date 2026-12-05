import { apiFetch } from '@/shared/lib/apiClient';

export interface ResetPasswordPayload {
   resetToken: string;
   newPassword: string;
   newPasswordConfirm: string;
}

// 새 비밀번호 설정 POST /auth/password/reset
// 어느 계정인지는 인증 때 받은 재설정 토큰으로 서버가 안다. 규칙 위반·현재와 같은 비밀번호·토큰 만료는 400이다.
export async function resetPassword(payload: ResetPasswordPayload): Promise<void> {
   await apiFetch<null>('/auth/password/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      auth: false,
   });
}

import { ApiError, apiFetch } from '@/shared/lib/apiClient';

// 재설정 인증번호 확인 POST /auth/password/reset/email/verify
// 맞으면 새 비밀번호 설정에 쓸 재설정 토큰(resetToken)을 돌려주고, 이 토큰은 화면이 떠 있는 동안 훅이 들고 있는다.
// 틀리거나(400) 만료됐거나(400) 5번 연속 틀려 잠기면(429) 실패한다. 인증번호를 새로 받으면 잠금이 풀린다.
export async function verifyResetCode(email: string, code: string): Promise<string> {
   const data = await apiFetch<{ resetToken?: unknown } | null>(
      '/auth/password/reset/email/verify',
      {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ email, code }),
         auth: false,
      },
   );

   // 토큰이 없으면 비밀번호를 바꿀 수 없으므로, 인증이 끝난 것으로 보지 않고 실패로 알린다.
   if (typeof data?.resetToken !== 'string' || !data.resetToken) {
      throw new ApiError('UNKNOWN', '이메일 인증 처리 중 오류가 발생했어요. 다시 시도해주세요');
   }
   return data.resetToken;
}

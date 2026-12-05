import { apiFetch } from '@/shared/lib/apiClient';

interface SendResetCodeData {
   expiresInSeconds?: number;
   resendAfterSeconds?: number;
}

// 서버가 값을 주지 않을 때 쓰는 기본값이다. (명세의 예시 값)
const DEFAULT_EXPIRES_IN_SECONDS = 300;
// 이 시간 안에 다시 보내면 서버가 429로 거절하므로, 응답에서 값이 빠져도 같은 시간을 기다리게 한다.
const DEFAULT_RESEND_AFTER_SECONDS = 60;

// 재설정 인증번호 발송 POST /auth/password/reset/email/send
// 가입 때와 반대로 가입된 이메일에만 보낸다. 가입되지 않았거나 구글 계정·탈퇴 회원이면 400,
// 너무 빨리 다시 보내거나 횟수를 넘기면 429다. 문구는 서버 message를 그대로 보여 준다.
// 로그인하기 전의 요청이라 로그인 토큰은 붙이지 않는다. (auth: false)
export async function sendResetCode(
   email: string,
): Promise<{ expiresInSeconds: number; resendAfterSeconds: number }> {
   const data = await apiFetch<SendResetCodeData | null>('/auth/password/reset/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
      auth: false,
   });

   // 메일은 이미 보냈으므로 응답에서 값을 읽지 못해도 실패로 보여 주지 않고 기본값으로 이어 간다.
   return {
      expiresInSeconds:
         typeof data?.expiresInSeconds === 'number'
            ? data.expiresInSeconds
            : DEFAULT_EXPIRES_IN_SECONDS,
      resendAfterSeconds:
         typeof data?.resendAfterSeconds === 'number'
            ? data.resendAfterSeconds
            : DEFAULT_RESEND_AFTER_SECONDS,
   };
}

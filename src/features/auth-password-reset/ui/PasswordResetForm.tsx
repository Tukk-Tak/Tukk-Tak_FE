'use client';

import { ArrowLeft, Lock } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { useGuestOnly } from '@/entities/user/model/useGuestOnly';
import { LOGIN_PATH, SIGNUP_PATH } from '@/shared/config/routes';
import { isPasswordValid } from '@/shared/lib/passwordRules';
import { useEmailVerification } from '@/shared/lib/useEmailVerification';
import { Button } from '@/shared/ui/Button';
import { EmailCodeField, EmailInputField } from '@/shared/ui/EmailVerifyField';
import { FieldMessage } from '@/shared/ui/FieldMessage';
import { PasswordFields } from '@/shared/ui/PasswordFields';
import { useToast } from '@/shared/ui/toastContext';
import { sendResetCode } from '../api/sendResetCode';
import { verifyResetCode } from '../api/verifyResetCode';
import { PASSWORD_RESET_ERROR } from '../model/errorCodes';
import { useResetSubmit } from '../model/useResetSubmit';

// 발송에 실패한 이유에 따라 대신 갈 곳
const SEND_ERROR_LINKS: Record<string, { href: string; label: string }> = {
   [PASSWORD_RESET_ERROR.SOCIAL_ACCOUNT]: { href: LOGIN_PATH, label: '로그인하기' },
   [PASSWORD_RESET_ERROR.EMAIL_NOT_REGISTERED]: { href: SIGNUP_PATH, label: '회원가입' },
};

function renderSendErrorLink({ code }: { code: string }) {
   if (!Object.hasOwn(SEND_ERROR_LINKS, code)) return null;
   const { href, label } = SEND_ERROR_LINKS[code];
   return (
      <>
         {' · '}
         <Link href={href} className="cursor-pointer underline underline-offset-4">
            {label}
         </Link>
      </>
   );
}

// 비밀번호 재설정. 이메일 인증(인증번호 입력칸은 인증이 끝나면 사라진다)을 마치면 새 비밀번호를 정하고, 저장하면 로그인 화면으로 보낸다.
// 인증 전에도 새 비밀번호 칸과 변경 버튼을 잠긴 모습으로 보여 줘서, 다음에 무엇을 하게 되는지 알 수 있게 한다.
export function PasswordResetForm() {
   const router = useRouter();
   const toast = useToast();
   // 이미 로그인한 사용자가 들어오면 메인으로 돌려보낸다. (로그인한 뒤의 비밀번호 변경은 마이페이지에서 다룬다.)
   useGuestOnly();

   const [email, setEmail] = useState('');
   const [password, setPassword] = useState('');
   const [passwordConfirm, setPasswordConfirm] = useState('');
   const emailVerification = useEmailVerification({
      sendCode: sendResetCode,
      verifyCode: verifyResetCode,
   });
   const resetSubmit = useResetSubmit();

   const verified = emailVerification.status === 'verified';
   // 인증에 성공하면 서버가 준 재설정 토큰. 화면 메모리에만 둔다. (새로고침하면 다시 인증한다.)
   const resetToken = emailVerification.verifiedResult;
   const canSubmit =
      verified &&
      resetToken !== null &&
      isPasswordValid(password) &&
      passwordConfirm === password &&
      !resetSubmit.submitting;

   // 입력을 고치면 이전 저장 실패 메시지는 더 이상 맞지 않는다.
   const changePassword = (value: string) => {
      setPassword(value);
      resetSubmit.clearError();
   };
   const changePasswordConfirm = (value: string) => {
      setPasswordConfirm(value);
      resetSubmit.clearError();
   };

   const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!canSubmit || resetToken === null) return;

      const result = await resetSubmit.submit({
         resetToken,
         newPassword: password,
         newPasswordConfirm: passwordConfirm,
      });
      // 토큰을 더 쓸 수 없으면 다시 눌러도 실패하므로, 이메일은 남긴 채 인증 전으로 되돌린다.
      if (result.status === 'expired') {
         toast.show(result.message, { tone: 'error' });
         emailVerification.reset();
         setPassword('');
         setPasswordConfirm('');
         resetSubmit.clearError();
         return;
      }
      if (result.status !== 'done') return;

      toast.show('비밀번호를 변경했어요. 새 비밀번호로 로그인해주세요', { tone: 'success' });
      router.replace(LOGIN_PATH);
   };

   return (
      // 단계가 바뀌어도 링크, 제목, 이메일 칸이 움직이지 않도록 위에서부터 차례로 쌓는다.
      <div className="w-full max-w-135">
         <Link
            href={LOGIN_PATH}
            // 화살표(16px)와 간격(8px)만큼 왼쪽으로 내어, 글자가 시작하는 위치를 아래 제목과 맞춘다.
            // (좁은 화면은 왼쪽 여백이 좁아 화살표가 잘리므로 md 이상에서만 적용한다.)
            className="inline-flex items-center gap-2 text-sm font-bold text-brand-brown hover:underline md:-ml-6"
         >
            <ArrowLeft aria-hidden className="size-4" />
            로그인으로 돌아가기
         </Link>

         <h1 className="mt-6 text-2xl font-bold text-black">비밀번호를 재설정해요</h1>
         <p className="mt-2 text-xs text-black/50">
            가입한 이메일을 인증하면 새 비밀번호를 정할 수 있어요.
         </p>

         <form onSubmit={handleSubmit} className="mt-6">
            <EmailInputField
               reserveMessageSpace
               buttonInside
               placeholder="you@example.com"
               email={email}
               verification={emailVerification}
               onEmailChange={setEmail}
               renderSendErrorExtra={renderSendErrorLink}
            />

            <div className="space-y-6 pt-2">
               <EmailCodeField email={email} verification={emailVerification} />

               <div>
                  {!verified && (
                     <p className="mb-3 flex items-center gap-2 text-xs text-black/50">
                        <Lock aria-hidden className="size-3.5" />
                        이메일 인증을 마치면 입력할 수 있어요
                     </p>
                  )}
                  {/* 인증이 끝나면 새로 그려서(key) 새 비밀번호 칸으로 바로 포커스를 옮긴다. */}
                  <PasswordFields
                     key={verified ? 'open' : 'locked'}
                     disabled={!verified}
                     autoFocus={verified}
                     label="새 비밀번호"
                     placeholder="8~16자 비밀번호"
                     password={password}
                     passwordConfirm={passwordConfirm}
                     onPasswordChange={changePassword}
                     onPasswordConfirmChange={changePasswordConfirm}
                  />
               </div>

               <div>
                  <Button type="submit" size="form" disabled={!canSubmit} className="w-full">
                     {resetSubmit.submitting ? '변경 중' : '비밀번호 변경하기'}
                  </Button>
                  {resetSubmit.error && (
                     <FieldMessage tone="error" className="mt-3 text-center">
                        {resetSubmit.error}
                     </FieldMessage>
                  )}
               </div>
            </div>
         </form>
      </div>
   );
}

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { WITHDRAWAL_ERROR, withdrawMember } from '@/entities/user/api/withdrawMember';
import { signOut } from '@/entities/user/model/sessionStore';
import type { AuthProvider } from '@/entities/user/types';
import { HOME_PATH, PROFILE_PATH } from '@/shared/config/routes';
import { isUnauthorizedError, toApiError, type ApiError } from '@/shared/lib/apiClient';
import { getAccessToken, isSameAccount } from '@/shared/lib/authToken';
import { useSingleFlight } from '@/shared/lib/useSingleFlight';
import { useToast } from '@/shared/ui/toastContext';

// 성공 응답의 안내 문구. 서버가 주는 문구와 같다. (apiFetch는 응답의 data만 돌려줘서, 성공 문구는 화면이 가지고 있다.)
const WITHDRAWN_TITLE = '탈퇴가 완료되었어요';
const WITHDRAWN_DESCRIPTION = '그동안 이용해주셔서 감사합니다';

// 서버·시스템 쪽 오류인지. 상태가 없는 오류(네트워크 끊김, 시간 초과, 예상 못 한 오류), 요청 과다·잠금(429), 서버 오류(5xx)다.
// 이런 오류는 입력을 고친다고 풀리지 않아서 빨간 토스트로 알린다.
function isSystemError(error: ApiError): boolean {
   return error.status === undefined || error.status === 429 || error.status >= 500;
}

// 회원 탈퇴 폼의 입력값, 확인 모달, 요청을 맡는다.
// - 본인 확인(이메일 가입: 비밀번호 입력, 구글 가입: 구글에서 다시 확인)과 개인정보 보관 동의가 모두 되어야 탈퇴할 수 있다.
// - 탈퇴 버튼을 누르면 한 번 더 확인하는 모달이 뜨고, 모달에서 확인해야 요청한다.
// - 성공하면 이 브라우저의 로그인을 정리하고 메인으로 보낸다. 실패하면 오류의 종류에 따라 비밀번호 칸·구글 영역·토스트·폼 아래에 알린다.
// - 요청 중에는 입력과 취소를 막는다. (취소로 화면이 사라지면 중복 제출 방지가 풀리고, 요청 뒤 고친 입력이 응답과 어긋난다.)
export function useWithdrawForm(authProvider: AuthProvider) {
   const router = useRouter();
   const toast = useToast();
   const { run, pending } = useSingleFlight();
   const isGoogle = authProvider === 'GOOGLE';

   const [password, setPassword] = useState('');
   // 구글에서 다시 확인하고 받은 ID 토큰. 구글 가입 회원만 쓴다.
   const [credential, setCredential] = useState<string | null>(null);
   const [agreed, setAgreed] = useState(false);
   const [confirming, setConfirming] = useState(false);
   // 서버가 돌려준 오류 중 입력 칸에 붙일 것(passwordError, googleError)과 폼 아래에 보여 줄 것(formError)
   const [passwordError, setPasswordError] = useState<string | undefined>();
   const [googleError, setGoogleError] = useState<string | undefined>();
   const [formError, setFormError] = useState<string | undefined>();

   const identityReady = isGoogle ? credential !== null : password !== '';
   const canSubmit = identityReady && agreed && !pending;

   const clearErrors = () => {
      setPasswordError(undefined);
      setGoogleError(undefined);
      setFormError(undefined);
   };

   const handlePasswordChange = (value: string) => {
      setPassword(value);
      clearErrors();
   };
   const handleCredential = (value: string) => {
      setCredential(value);
      clearErrors();
   };
   const handleAgreedChange = (value: boolean) => {
      setAgreed(value);
      setFormError(undefined);
   };

   // 탈퇴 버튼: 바로 요청하지 않고 확인 모달을 띄운다.
   const requestWithdraw = () => {
      if (!canSubmit) return;
      clearErrors();
      setConfirming(true);
   };

   const cancelConfirm = () => setConfirming(false);

   const submit = async () => {
      if (!canSubmit) {
         setConfirming(false);
         return;
      }
      setConfirming(false);

      // 요청을 보낸 시점의 로그인 토큰. 응답이 늦게 왔을 때 그 사이 다른 계정으로 바뀌었는지 가려내는 데 쓴다.
      const tokenAtStart = getAccessToken();

      await run(async () => {
         try {
            await withdrawMember(isGoogle && credential ? { credential } : { password });

            // 응답을 기다리는 사이 다른 계정으로 바뀌었다면, 이 응답은 그 계정의 것이 아니므로 로그아웃·안내 모두 하지 않는다.
            if (!isSameAccount(getAccessToken(), tokenAtStart)) return;

            // 서버가 로그인을 무효화했으니 이 브라우저의 로그인도 정리하고, 로그인 화면 대신 메인으로 보낸다.
            // (직접 정리하므로 "시간이 지나서 로그아웃됐어요" 안내는 뜨지 않는다.)
            toast.show(WITHDRAWN_TITLE, { tone: 'success', description: WITHDRAWN_DESCRIPTION });
            void signOut({ redirectTo: HOME_PATH });
         } catch (error) {
            if (!isSameAccount(getAccessToken(), tokenAtStart)) return;
            // 로그인 시간이 지난 경우는 apiClient가 이미 안내했다.
            if (isUnauthorizedError(error)) return;

            const apiError = toApiError(error);
            if (apiError.code === WITHDRAWAL_ERROR.PASSWORD_MISMATCH) {
               setPasswordError(apiError.message);
            } else if (
               apiError.code === WITHDRAWAL_ERROR.GOOGLE_MISMATCH ||
               apiError.code === WITHDRAWAL_ERROR.GOOGLE_TOKEN_INVALID
            ) {
               // 받아 둔 토큰은 더 쓸 수 없으므로 버리고, 같은 계정으로 다시 확인하게 한다.
               setCredential(null);
               setGoogleError(apiError.message);
            } else if (isSystemError(apiError)) {
               // 비밀번호를 여러 번 틀려 잠긴 경우(429)를 포함해, 잠시 뒤 다시 시도할 일은 토스트로 알린다.
               toast.show(apiError.message, { tone: 'error' });
            } else {
               setFormError(apiError.message);
            }
         }
      });
   };

   const cancel = () => router.replace(PROFILE_PATH);

   return {
      isGoogle,
      password,
      credentialConfirmed: credential !== null,
      agreed,
      confirming,
      passwordError,
      googleError,
      formError,
      canSubmit,
      pending,
      onPasswordChange: handlePasswordChange,
      onCredential: handleCredential,
      onAgreedChange: handleAgreedChange,
      requestWithdraw,
      cancelConfirm,
      submit,
      cancel,
   };
}

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { signOut } from '@/entities/user/model/sessionStore';
import { LOGIN_PATH } from '@/shared/config/routes';
import { isUnauthorizedError, toApiError } from '@/shared/lib/apiClient';
import { getAccessToken, isSameAccount } from '@/shared/lib/authToken';
import { checkPasswordRules, type PasswordRuleResult } from '@/shared/lib/passwordRules';
import { useSingleFlight } from '@/shared/lib/useSingleFlight';
import { useToast } from '@/shared/ui/toastContext';
import {
   changePassword,
   PASSWORD_CHANGED_DESCRIPTION,
   PASSWORD_CHANGED_TITLE,
} from '../api/changePassword';
import { PASSWORD_CHANGE_ERROR } from './errorCodes';

// 화면이 먼저 잡는 오류의 문구(시안). 서버가 준 오류는 서버 문구를 그대로 쓴다.
const CONFIRM_MISMATCH_MESSAGE = '비밀번호가 일치하지 않아요';
const SAME_AS_CURRENT_MESSAGE = '현재 비밀번호와 다른 비밀번호를 입력해 주세요';

// 규칙 목록의 표시 순서(시안). 8~16자 → 영문 → 숫자 → 특수문자 순으로 2열에 놓는다.
const RULE_ORDER = ['length', 'letter', 'number', 'special'];

function orderedRules(password: string): PasswordRuleResult[] {
   const results = checkPasswordRules(password);
   return RULE_ORDER.map((id) => results.find((rule) => rule.id === id)).filter(
      (rule): rule is PasswordRuleResult => rule !== undefined,
   );
}

// 서버가 돌려준 오류 중 입력 칸에 붙일 것(current, next)과 폼 아래에 보여 줄 것(form)
// (화면이 직접 확인하는 오류는 여기에 저장하지 않고 현재 입력에서 계산한다. 입력이 바뀌면 오류도 따라서 사라지게 하려는 것이다.)
interface PasswordChangeErrors {
   current?: string;
   next?: string;
   form?: string;
}

// 비밀번호 변경 폼의 입력값, 검증, 요청을 맡는다.
// - 세 칸이 모두 채워지면 변경할 수 있다. 누르면 화면에서 먼저 확인한다. (규칙, 현재와 다른지, 확인과 같은지)
// - 성공하면 서버가 기존 로그인을 무효화하므로, 로그아웃(이 브라우저의 로그인 정리)하고 로그인 화면으로 보낸다.
// - 실패하면 서버 문구를 그대로 보여 준다. 현재 비밀번호 오류는 현재 칸에, 같은 비밀번호 오류는 새 비밀번호 칸에, 나머지(잠김 등)는 폼 아래에 둔다.
export function usePasswordChange() {
   const router = useRouter();
   const toast = useToast();
   const { run, pending } = useSingleFlight();

   const [current, setCurrent] = useState('');
   const [next, setNext] = useState('');
   const [confirm, setConfirm] = useState('');
   const [errors, setErrors] = useState<PasswordChangeErrors>({});
   // 입력 칸을 벗어난 뒤에야 미충족을 오류로 알린다. (입력 도중에는 아직 쓰는 중이므로) 변경하기를 누른 뒤에는 모두 알린다.
   const [nextTouched, setNextTouched] = useState(false);
   const [confirmTouched, setConfirmTouched] = useState(false);
   const [submitted, setSubmitted] = useState(false);

   const rules = orderedRules(next);
   const rulesPassed = rules.every((rule) => rule.passed);
   const showRuleFailures = (nextTouched || submitted) && next !== '' && !rulesPassed;
   const confirmMismatch = (confirmTouched || submitted) && confirm !== '' && confirm !== next;
   // 새 비밀번호가 현재와 같은지는 지금 입력에서 계산한다. (변경하기를 누른 뒤부터 알린다. 현재나 새 비밀번호를 고쳐 달라지면 바로 사라진다.)
   const sameAsCurrent = submitted && next !== '' && next === current;

   const canSubmit = current !== '' && next !== '' && confirm !== '' && !pending;

   // 입력을 고치면 그 칸의 서버 오류(와 폼 아래 오류)는 지운다. 고친 값으로 다시 시도할 수 있게 한다.
   // "새 비밀번호가 현재와 같다"는 서버 오류는 현재·새 비밀번호 두 값의 조합에 대한 것이라, 어느 쪽을 고쳐도 지운다.
   const handleCurrentChange = (value: string) => {
      setCurrent(value);
      setErrors((prev) => ({ ...prev, current: undefined, next: undefined, form: undefined }));
   };
   const handleNextChange = (value: string) => {
      setNext(value);
      setErrors((prev) => ({ ...prev, next: undefined, form: undefined }));
   };
   const handleConfirmChange = (value: string) => {
      setConfirm(value);
      setErrors((prev) => ({ ...prev, form: undefined }));
   };

   const showFailure = (error: unknown) => {
      // 로그인 시간이 지난 경우는 apiClient가 이미 안내했다.
      if (isUnauthorizedError(error)) return;

      const apiError = toApiError(error);
      if (apiError.code === PASSWORD_CHANGE_ERROR.CURRENT_MISMATCH) {
         setErrors({ current: apiError.message });
      } else if (apiError.code === PASSWORD_CHANGE_ERROR.SAME_AS_CURRENT) {
         setErrors({ next: apiError.message });
      } else {
         setErrors({ form: apiError.message });
      }
   };

   const submit = async () => {
      if (!canSubmit) return;

      setSubmitted(true);
      // 규칙을 못 지켰거나, 확인과 다르거나, 현재와 같으면 요청하지 않는다. (오류 표시는 위의 계산값이 한다.)
      if (!rulesPassed || next !== confirm || next === current) return;
      setErrors({});

      // 요청을 보낸 시점의 로그인 토큰. 응답이 늦게 왔을 때 그 사이 새로 로그인했는지 가려내는 데 쓴다.
      const tokenAtStart = getAccessToken();

      await run(async () => {
         try {
            await changePassword({
               currentPassword: current,
               newPassword: next,
               newPasswordConfirm: confirm,
            });
         } catch (error) {
            showFailure(error);
            return;
         }

         // 서버가 기존 로그인을 무효화했으니, 이 브라우저의 로그인도 정리하고 다시 로그인하게 한다.
         // (직접 정리하므로 "시간이 지나서 로그아웃됐어요" 안내는 뜨지 않는다.)
         toast.show(PASSWORD_CHANGED_TITLE, {
            tone: 'success',
            description: PASSWORD_CHANGED_DESCRIPTION,
         });
         // 응답을 기다리는 사이 다른 탭에서 새로 로그인했다면, 그 새 로그인은 무효화되지 않았으므로 지우지 않는다.
         // (토큰 문자열은 재발급으로 바뀔 수 있으므로 같은 회원의 토큰인지로 비교한다.)
         if (!isSameAccount(getAccessToken(), tokenAtStart)) return;
         // 로그인한 사용자만 보는 화면(마이페이지)은 로그아웃을 보면 메인으로 가려 하므로, 여기서는 로그인으로 가야 한다고 알려 둔다.
         void signOut({ redirectTo: LOGIN_PATH });
         router.replace(LOGIN_PATH);
      });
   };

   return {
      current,
      next,
      confirm,
      rules,
      showRuleFailures,
      currentError: errors.current,
      nextError: errors.next ?? (sameAsCurrent ? SAME_AS_CURRENT_MESSAGE : undefined),
      confirmError: confirmMismatch ? CONFIRM_MISMATCH_MESSAGE : undefined,
      formError: errors.form,
      canSubmit,
      pending,
      onCurrentChange: handleCurrentChange,
      onNextChange: handleNextChange,
      onConfirmChange: handleConfirmChange,
      onNextBlur: () => setNextTouched(true),
      onConfirmBlur: () => setConfirmTouched(true),
      submit,
   };
}

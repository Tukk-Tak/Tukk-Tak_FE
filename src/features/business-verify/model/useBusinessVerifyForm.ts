import { useState } from 'react';
import { BUSINESS_VERIFY_ERROR, verifyMyBusiness } from '@/entities/user/api/verifyMyBusiness';
import { updateUser } from '@/entities/user/model/sessionStore';
import type { MemberBusiness } from '@/entities/user/types';
import { isUnauthorizedError, toApiError, type ApiError } from '@/shared/lib/apiClient';
import { getAccessToken, isSameAccount } from '@/shared/lib/authToken';
import {
   formatBusinessNumber,
   isValidBusinessNumber,
   isValidOpenDate,
} from '@/shared/lib/businessNumber';
import { useSingleFlight } from '@/shared/lib/useSingleFlight';
import { useToast } from '@/shared/ui/toastContext';

// 성공·변경 없음 안내 문구. 서버가 주는 문구와 같은 뜻이다. (apiFetch는 응답의 data만 돌려줘서, 성공 문구는 화면이 가지고 있다.)
const BUSINESS_VERIFIED_MESSAGE = '사업자 인증이 완료되었어요.';
const BUSINESS_UNCHANGED_MESSAGE = '변경된 내용이 없어요.';

// 서버·시스템 쪽 오류인지. 상태가 없는 오류(네트워크 끊김, 시간 초과, 예상 못 한 오류), 요청 과다(429), 서버 오류(5xx, 국세청 장애 503 포함)다.
function isSystemError(error: ApiError): boolean {
   return error.status === undefined || error.status === 429 || error.status >= 500;
}

interface UseBusinessVerifyFormOptions {
   // 인증에 성공했을 때. 서버가 돌려준 사업자 정보를 넘긴다.
   onVerified: (business: MemberBusiness) => void;
   // 지금 인증된 번호와 같은 번호를 다시 보내서 바뀐 것이 없을 때
   onUnchanged: () => void;
}

// 사업자 인증 폼의 입력값, 검증, 요청을 맡는다. (최초 인증과 수정 모두 같은 요청이다.)
// - 번호 10자리와 개업일자가 올바르면 인증할 수 있다. 오류는 입력 칸을 벗어난 뒤에야 알린다.
// - 대표자명은 회원 이름과 같아야 해서 입력받지 않고 요청에도 보내지 않는다.
// - 실패하면 서버 문구를 폼 위에 그대로 보여 준다. 입력을 고치면 지운다.
// - 인증 중에는 입력을 막는다. (요청 뒤에 고친 값이 응답과 어긋나지 않게)
export function useBusinessVerifyForm({ onVerified, onUnchanged }: UseBusinessVerifyFormOptions) {
   const toast = useToast();
   const { run, pending } = useSingleFlight();

   const [businessNumber, setBusinessNumber] = useState('');
   const [openDate, setOpenDate] = useState('');
   const [touched, setTouched] = useState({ businessNumber: false, openDate: false });
   const [formError, setFormError] = useState<string | undefined>();

   const numberValid = isValidBusinessNumber(businessNumber);
   const dateValid = isValidOpenDate(openDate);
   const canSubmit = numberValid && dateValid && !pending;

   const numberError =
      touched.businessNumber && businessNumber && !numberValid
         ? '사업자 등록번호 10자리를 입력해주세요'
         : undefined;
   const dateError =
      touched.openDate && openDate && !dateValid ? '올바른 개업일자를 입력해주세요' : undefined;

   const handleNumberChange = (value: string) => {
      setBusinessNumber(formatBusinessNumber(value));
      setFormError(undefined);
   };
   const handleDateChange = (value: string) => {
      setOpenDate(value);
      setFormError(undefined);
   };

   const submit = async () => {
      if (!canSubmit) return;
      setFormError(undefined);

      // 요청을 보낸 시점의 로그인 토큰. 응답이 늦게 왔을 때 그 사이 다른 계정으로 바뀌었는지 가려내는 데 쓴다.
      const tokenAtStart = getAccessToken();

      await run(async () => {
         try {
            const business = await verifyMyBusiness({ businessNumber, openDate });

            // 응답을 기다리는 사이 다른 계정으로 바뀌었다면, 이 응답은 그 계정의 것이 아니므로 세션·안내·화면 전환 모두 하지 않는다.
            if (!isSameAccount(getAccessToken(), tokenAtStart)) return;

            // 헤더·프로필 메뉴의 인증 표시가 바로 바뀌게 세션을 갱신한다.
            updateUser({ isBusinessVerified: true });
            toast.show(BUSINESS_VERIFIED_MESSAGE, { tone: 'success' });
            onVerified(business);
         } catch (error) {
            // 실패 응답도 마찬가지로, 그 사이 다른 계정으로 바뀌었다면 그 계정의 것이 아니므로 아무것도 하지 않는다.
            if (!isSameAccount(getAccessToken(), tokenAtStart)) return;

            // 로그인 시간이 지난 경우는 apiClient가 이미 안내했다.
            if (isUnauthorizedError(error)) return;

            const apiError = toApiError(error);
            if (apiError.code === BUSINESS_VERIFY_ERROR.ALREADY_VERIFIED) {
               // 오류가 아니다. 지금 인증된 번호와 같아서 바뀐 것이 없다.
               toast.show(BUSINESS_UNCHANGED_MESSAGE, { tone: 'info' });
               onUnchanged();
            } else if (isSystemError(apiError)) {
               // 서버·시스템 오류는 입력을 고친다고 풀리지 않고 잠시 뒤 다시 시도할 일이라서, 빨간 토스트로 알린다.
               toast.show(apiError.message, { tone: 'error' });
            } else {
               // 입력한 정보가 맞지 않은 경우(불일치, 폐업, 이미 사용 중, 형식 오류)는 폼 위에 안내한다.
               setFormError(apiError.message);
            }
         }
      });
   };

   return {
      values: { businessNumber, openDate },
      numberError,
      dateError,
      formError,
      canSubmit,
      pending,
      onNumberChange: handleNumberChange,
      onDateChange: handleDateChange,
      onNumberBlur: () => setTouched((prev) => ({ ...prev, businessNumber: true })),
      onDateBlur: () => setTouched((prev) => ({ ...prev, openDate: true })),
      submit,
   };
}

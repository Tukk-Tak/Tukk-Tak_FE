import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { PROFILE_UPDATE_ERROR, updateMyProfile } from '@/entities/user/api/updateMyProfile';
import { getNicknameError } from '@/entities/user/model/nickname';
import { updateUser } from '@/entities/user/model/sessionStore';
import { useNicknameCheck } from '@/entities/user/model/useNicknameCheck';
import type { MemberProfile } from '@/entities/user/types';
import { PROFILE_PATH } from '@/shared/config/routes';
import { isUnauthorizedError, toApiError } from '@/shared/lib/apiClient';
import { getAccessToken, isSameAccount } from '@/shared/lib/authToken';
import {
   formatPhone,
   isValidMobilePhone,
   isValidPhone,
   onlyDigits,
   sanitizePhoneInput,
} from '@/shared/lib/phone';
import { useSingleFlight } from '@/shared/lib/useSingleFlight';
import { useToast } from '@/shared/ui/toastContext';

// 주소는 255자까지 받는다. 넘으면 서버가 거절하므로 입력 칸에서 미리 막는다.
export const ADDRESS_MAX_LENGTH = 255;

// 성공 응답의 안내 문구. 서버가 주는 문구와 같은 뜻이다. (apiFetch는 응답의 data만 돌려줘서, 성공 문구는 화면이 가지고 있다.)
const PROFILE_UPDATED_MESSAGE = '회원 정보가 수정되었어요.';

const PHONE_FORMAT_MESSAGE = '전화번호 형식이 맞지 않아요';

interface ProfileEditValues {
   nickname: string;
   phone: string;
   businessPhone: string;
   address: string;
   aiUsageAgreed: boolean;
}

// 서버가 주는 값으로 폼의 처음 값을 만든다. 전화번호는 숫자만 오는 경우가 있어서 하이픈을 맞춰 보여 준다.
function initialValues(profile: MemberProfile): ProfileEditValues {
   return {
      nickname: profile.nickname,
      phone: profile.phone ? formatPhone(profile.phone) : '',
      businessPhone: profile.businessPhone ? formatPhone(profile.businessPhone) : '',
      address: profile.address ?? '',
      aiUsageAgreed: profile.aiUsageAgreed,
   };
}

// 회원 정보 수정 폼의 입력값, 검증, 닉네임 중복확인, 저장을 맡는다.
// - 바꾼 항목만 검사한다. (서버에 이미 저장된 값은 우리 규칙과 달라도 다른 항목을 저장하는 데 걸리지 않게 한다.)
// - 닉네임을 바꿨다면 중복확인을 거쳐야 저장할 수 있다. 바꾸지 않았다면 확인 없이 쓸 수 있다.
//   (내 현재 닉네임을 중복확인하면 "사용 중"으로 나오기 때문이다. 서버도 저장할 때 다시 확인하고 409로 알려 준다.)
// - 저장 버튼은 바뀐 것이 있고 입력이 올바를 때만 켜진다. 저장하면 세션의 닉네임을 갱신하고 조회 화면으로 돌아간다.
export function useProfileEditForm(profile: MemberProfile) {
   const router = useRouter();
   const toast = useToast();
   const { run, pending } = useSingleFlight();
   const nicknameCheck = useNicknameCheck();

   // 수정 화면이 아직 떠 있는지. (개발 모드에서 효과가 두 번 실행돼도 맞도록 켜고 끄는 쪽을 모두 효과 안에 둔다.)
   const mountedRef = useRef(false);
   useEffect(() => {
      mountedRef.current = true;
      return () => {
         mountedRef.current = false;
      };
   }, []);

   const [initial] = useState(() => initialValues(profile));
   const [values, setValues] = useState<ProfileEditValues>(initial);
   const [touched, setTouched] = useState({ nickname: false, phone: false, businessPhone: false });
   const [formError, setFormError] = useState<string | undefined>();

   const nicknameChanged = values.nickname !== initial.nickname;
   const phoneChanged = onlyDigits(values.phone) !== onlyDigits(initial.phone);
   const businessPhoneChanged =
      onlyDigits(values.businessPhone) !== onlyDigits(initial.businessPhone);
   const addressChanged = values.address.trim() !== initial.address.trim();
   const consentChanged = values.aiUsageAgreed !== initial.aiUsageAgreed;
   const changed =
      nicknameChanged || phoneChanged || businessPhoneChanged || addressChanged || consentChanged;

   const nicknameFormatError = nicknameChanged ? getNicknameError(values.nickname) : undefined;
   const phoneError = phoneChanged
      ? !values.phone.trim()
         ? '개인 전화번호를 입력해주세요'
         : !isValidMobilePhone(values.phone)
           ? PHONE_FORMAT_MESSAGE
           : undefined
      : undefined;
   const businessPhoneError =
      businessPhoneChanged && values.businessPhone.trim() && !isValidPhone(values.businessPhone)
         ? PHONE_FORMAT_MESSAGE
         : undefined;

   // 바꾼 닉네임은 중복확인을 마쳐야 한다. 바꾸지 않았다면 확인이 필요 없다.
   const nicknameOk = !nicknameChanged || nicknameCheck.status === 'available';

   const canSave =
      changed &&
      !nicknameFormatError &&
      nicknameOk &&
      !phoneError &&
      !businessPhoneError &&
      !pending;

   const handleNicknameChange = (nickname: string) => {
      setValues((prev) => ({ ...prev, nickname }));
      // 닉네임을 고치면 이전 확인 결과(와 저장 때 받은 "이미 사용 중" 오류)는 무효다.
      nicknameCheck.reset();
      setFormError(undefined);
   };
   const handlePhoneChange = (phone: string) => {
      setValues((prev) => ({ ...prev, phone: sanitizePhoneInput(phone) }));
      setFormError(undefined);
   };
   const handleBusinessPhoneChange = (businessPhone: string) => {
      setValues((prev) => ({ ...prev, businessPhone: sanitizePhoneInput(businessPhone) }));
      setFormError(undefined);
   };
   const handleAddressChange = (address: string) => {
      setValues((prev) => ({ ...prev, address }));
      setFormError(undefined);
   };
   // 요청 중에는 동의 스위치도 바꾸지 못하게 한다. (이미 보낸 값과 화면이 어긋나지 않게)
   const handleConsentChange = (aiUsageAgreed: boolean) => {
      if (pending) return;
      setValues((prev) => ({ ...prev, aiUsageAgreed }));
      setFormError(undefined);
   };

   const handlePhoneBlur = () => {
      setValues((prev) => ({ ...prev, phone: formatPhone(prev.phone) }));
      setTouched((prev) => ({ ...prev, phone: true }));
   };
   const handleBusinessPhoneBlur = () => {
      setValues((prev) => ({ ...prev, businessPhone: formatPhone(prev.businessPhone) }));
      setTouched((prev) => ({ ...prev, businessPhone: true }));
   };

   const submit = async () => {
      if (!canSave) return;
      setFormError(undefined);

      // 요청을 보낸 시점의 로그인 토큰. 응답이 늦게 왔을 때 그 사이 다른 계정으로 바뀌었는지 가려내는 데 쓴다.
      const tokenAtStart = getAccessToken();

      await run(async () => {
         try {
            const result = await updateMyProfile({
               nickname: values.nickname,
               phone: formatPhone(values.phone),
               // 비운 선택 항목은 null로 보낸다. (빈 문자열은 전화번호 형식 오류가 될 수 있다.)
               // 숫자가 하나도 없는 입력("-" 등)도 빈 값으로 본다.
               businessPhone: onlyDigits(values.businessPhone)
                  ? formatPhone(values.businessPhone)
                  : null,
               address: values.address.trim() ? values.address.trim() : null,
               aiUsageAgreed: values.aiUsageAgreed,
            });

            // 응답을 기다리는 사이 다른 계정으로 바뀌었다면, 이 응답은 그 계정의 것이 아니므로 세션·안내·이동 모두 하지 않는다.
            // (토큰 문자열은 재발급으로 바뀔 수 있으므로 같은 회원의 토큰인지로 비교한다.)
            if (!isSameAccount(getAccessToken(), tokenAtStart)) return;

            // 세션의 사용자 이름을 새 닉네임으로 바꿔 헤더·사이드바에 바로 보이게 한다.
            updateUser({ nickname: result.nickname });
            toast.show(PROFILE_UPDATED_MESSAGE, { tone: 'success' });
            // 조회 화면으로 돌아간다. 저장 중에 뒤로 가기·메뉴로 이미 화면을 떠났다면 그 선택을 존중해 이동하지 않는다.
            // (replace: 뒤로 가기가 이미 저장한 수정 화면으로 돌아오지 않게)
            if (mountedRef.current) router.replace(PROFILE_PATH);
         } catch (error) {
            // 로그인 시간이 지난 경우는 apiClient가 이미 안내했다.
            if (isUnauthorizedError(error)) return;

            const apiError = toApiError(error);
            if (apiError.code === PROFILE_UPDATE_ERROR.NICKNAME_ALREADY_USED) {
               // 중복확인 뒤 저장하기 전에 다른 사람이 같은 이름을 쓴 경우. 닉네임 칸에 서버 문구를 보여 준다.
               nicknameCheck.reject(apiError.message);
            } else {
               setFormError(apiError.message);
            }
         }
      });
   };

   const cancel = () => router.replace(PROFILE_PATH);

   return {
      values,
      nickname: {
         changed: nicknameChanged,
         formatError: nicknameFormatError,
         touched: touched.nickname,
         check: nicknameCheck,
         onChange: handleNicknameChange,
         onBlur: () => setTouched((prev) => ({ ...prev, nickname: true })),
      },
      phone: {
         error: phoneError,
         touched: touched.phone,
         onChange: handlePhoneChange,
         onBlur: handlePhoneBlur,
      },
      businessPhone: {
         error: businessPhoneError,
         touched: touched.businessPhone,
         onChange: handleBusinessPhoneChange,
         onBlur: handleBusinessPhoneBlur,
      },
      onAddressChange: handleAddressChange,
      onConsentChange: handleConsentChange,
      formError,
      canSave,
      pending,
      submit,
      cancel,
   };
}

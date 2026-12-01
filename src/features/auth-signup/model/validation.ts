import { getNicknameError } from '@/entities/user/model/nickname';
import {
   formatBusinessNumber,
   isValidBusinessNumber,
   isValidOpenDate,
} from '@/shared/lib/businessNumber';
import {
   formatPhone,
   isValidMobilePhone,
   isValidPhone,
   onlyDigits,
   sanitizePhoneInput,
} from '@/shared/lib/phone';
import type { StoreValues } from '../types';

// 서버 검증 규칙이 확정되면 이 파일의 규칙만 맞춰서 바꾼다.

// 전화번호 처리는 마이페이지 회원 정보와 함께 쓰므로 shared/lib/phone에, 닉네임 규칙은 entities/user에 있다.
// (기존 import 경로가 그대로 동작하게 다시 내보낸다.)
export {
   formatBusinessNumber,
   formatPhone,
   getNicknameError,
   isValidBusinessNumber,
   isValidMobilePhone,
   isValidOpenDate,
   isValidPhone,
   onlyDigits,
   sanitizePhoneInput,
};

// 이메일 형식 검사(isValidEmail)는 로그인과 함께 쓰므로 shared/lib에 있다.

// 비밀번호 규칙은 재설정과 함께 쓰므로 shared/lib/passwordRules에 있다.

// ── 사업자 등록번호, 개업일자 ──
// 형식 처리는 마이페이지 사업자 인증과 함께 쓰므로 shared/lib/businessNumber에 있다. (위에서 다시 내보낸다.)

// 닉네임 / 사업장명 규칙(getNicknameError)은 마이페이지 회원 정보 수정과 함께 쓰므로 entities/user에 있다.

// ── 2단계 입력값 전체 ──
export type StoreErrors = Partial<Record<keyof StoreValues, string>>;

// 사업자 인증과 업장 정보는 선택이지만, 하나라도 입력했다면 나머지도 필수가 된다.
export const hasBusinessInput = (values: StoreValues) =>
   Boolean(values.businessNumber || values.openDate);
export const hasStoreInfoInput = (values: StoreValues) =>
   Boolean(values.storeAddress.trim() || values.storePhone.trim());

export function getStoreStepErrors(values: StoreValues): StoreErrors {
   const errors: StoreErrors = {};

   if (!values.name.trim()) errors.name = '이름을 입력해주세요';

   const nicknameError = getNicknameError(values.nickname);
   if (nicknameError) errors.nickname = nicknameError;

   if (!values.phone.trim()) errors.phone = '전화번호를 입력해주세요';
   else if (!isValidMobilePhone(values.phone)) errors.phone = '전화번호 형식이 맞지 않아요';

   if (hasBusinessInput(values)) {
      if (!values.businessNumber) errors.businessNumber = '사업자 등록번호를 입력해주세요';
      else if (!isValidBusinessNumber(values.businessNumber)) {
         errors.businessNumber = '사업자 등록번호 10자리를 입력해주세요';
      }

      if (!values.openDate) errors.openDate = '개업일자를 입력해주세요';
      else if (!isValidOpenDate(values.openDate))
         errors.openDate = '올바른 개업일자를 입력해주세요';
   }

   if (hasStoreInfoInput(values)) {
      if (!values.storeAddress.trim()) errors.storeAddress = '업장 주소를 입력해주세요';

      if (!values.storePhone.trim()) errors.storePhone = '업장 전화번호를 입력해주세요';
      else if (!isValidPhone(values.storePhone)) errors.storePhone = '전화번호 형식이 맞지 않아요';
   }

   return errors;
}

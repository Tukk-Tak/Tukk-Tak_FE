// 전화번호 처리. 회원가입과 마이페이지 회원 정보가 함께 쓰므로 한 곳에 둔다.

export const onlyDigits = (value: string) => value.replace(/\D/g, '');

// ── 전화번호 형식 검사 ──
// 휴대폰: 010 등으로 시작하는 10~11자리 / 일반 전화(지역번호 포함): 0으로 시작하는 9~11자리
const MOBILE_PATTERN = /^01[016789]\d{7,8}$/;
const PHONE_PATTERN = /^0\d{8,10}$/;

export const isValidMobilePhone = (value: string) => MOBILE_PATTERN.test(onlyDigits(value));
export const isValidPhone = (value: string) => PHONE_PATTERN.test(onlyDigits(value));

// 입력하는 동안에는 숫자와 하이픈만 허용한다. (하이픈은 입력 칸을 벗어날 때 자리수에 맞게 넣는다.)
// 에디터의 푸터 전화번호용(shared/lib/sanitizePhone)과는 허용하는 글자가 달라서 따로 둔다.
export const sanitizePhoneInput = (value: string) => value.replace(/[^\d-]/g, '').slice(0, 13);

// 입력 중에는 자리수가 정해지지 않아 하이픈 위치가 모호하므로, 완성된 번호일 때만 맞춰서 바꾼다.
// 서버는 숫자만("01000000001") 주는 경우가 있어서, 화면에 보여 줄 때도 이 함수로 "010-0000-0001" 형태로 맞춘다.
export function formatPhone(value: string) {
   const digits = onlyDigits(value);
   if (digits.length < 9) return value;

   if (digits.startsWith('02')) {
      return digits.length === 9
         ? `${digits.slice(0, 2)}-${digits.slice(2, 5)}-${digits.slice(5)}`
         : `${digits.slice(0, 2)}-${digits.slice(2, 6)}-${digits.slice(6)}`;
   }
   return digits.length === 10
      ? `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`
      : `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
}

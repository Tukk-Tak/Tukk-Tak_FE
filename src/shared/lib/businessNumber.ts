import { onlyDigits } from './phone';

// 사업자 등록번호: 000-00-00000
export function formatBusinessNumber(value: string) {
   const digits = onlyDigits(value).slice(0, 10);
   return [digits.slice(0, 3), digits.slice(3, 5), digits.slice(5)].filter(Boolean).join('-');
}

export const isValidBusinessNumber = (value: string) => onlyDigits(value).length === 10;

// 보여 줄 때 끝 네 자리를 가린다. "1234567890" → "123-45-6●●●●"
// 10자리가 아니면 가릴 기준을 알 수 없으므로 하이픈만 맞춰 그대로 둔다.
export function maskBusinessNumber(value: string) {
   const digits = onlyDigits(value);
   if (digits.length !== 10) return formatBusinessNumber(value);
   return `${digits.slice(0, 3)}-${digits.slice(3, 5)}-${digits[5]}●●●●`;
}

function todayString() {
   const now = new Date();
   const month = String(now.getMonth() + 1).padStart(2, '0');
   const day = String(now.getDate()).padStart(2, '0');
   return `${now.getFullYear()}-${month}-${day}`;
}

// 개업일자: 실제로 있는 날짜이고 미래가 아니어야 한다.
export function isValidOpenDate(value: string) {
   if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

   const date = new Date(`${value}T00:00:00`);
   if (Number.isNaN(date.getTime())) return false;
   // Date는 2023-02-30 같은 날짜를 3월 2일로 자동 보정하므로, 입력한 연·월·일과 같은지 다시 확인한다.
   const [year, month, day] = value.split('-').map(Number);
   if (date.getFullYear() !== year || date.getMonth() + 1 !== month || date.getDate() !== day) {
      return false;
   }
   // 같은 형식의 문자열은 사전순 비교가 곧 날짜순 비교다. 미래 날짜는 개업일자가 될 수 없다.
   return value >= '1900-01-01' && value <= todayString();
}

// 개업일자 입력 칸이 고를 수 있는 마지막 날(오늘)
export const maxOpenDate = todayString;

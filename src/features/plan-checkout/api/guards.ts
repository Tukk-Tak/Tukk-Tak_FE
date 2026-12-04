import { parseIsoDate } from '@/shared/lib/date';

// 결제 응답을 읽을 때 쓰는 확인. 금액이나 날짜가 이상한 채로 결제를 진행하지 않으려는 것이다.
export const isPositiveInteger = (value: unknown): value is number =>
   typeof value === 'number' && Number.isInteger(value) && value > 0;

export const isDateText = (value: unknown): value is string =>
   typeof value === 'string' && parseIsoDate(value) !== null;

export const isText = (value: unknown): value is string =>
   typeof value === 'string' && value !== '';

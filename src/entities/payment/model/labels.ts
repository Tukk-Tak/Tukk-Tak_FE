import type { StatusBadgeTone } from '@/shared/ui/StatusBadge';

// 결제 내역 명세의 예시는 KAKAO이고 결제 준비·승인은 KAKAOPAY라서 둘 다 받는다.
const METHOD_LABEL: Record<string, string> = {
   TOSS: '토스',
   KAKAO: '카카오페이',
   KAKAOPAY: '카카오페이',
};

export function getPaymentMethodLabel(method: string): string {
   return Object.hasOwn(METHOD_LABEL, method) ? METHOD_LABEL[method] : method || '-';
}

// 결제 내역의 상태는 결제 완료(PAID)와 취소(CANCELED) 두 가지이다. 실패한 결제는 서버가 내역에 남기지 않는다.
const STATUS_BADGE: Record<string, { label: string; tone: StatusBadgeTone }> = {
   PAID: { label: '결제 완료', tone: 'green' },
   CANCELED: { label: '취소됨', tone: 'gray' },
};

// 모르는 상태는 완료나 실패로 단정하지 않는다.
export function getPaymentStatusBadge(status: string) {
   return Object.hasOwn(STATUS_BADGE, status)
      ? STATUS_BADGE[status]
      : { label: '확인 필요', tone: 'gray' as const };
}

// 결제창에서 돌아오는 주소. 카카오페이의 복귀 주소는 백엔드 설정이므로 이 값과 맞아야 한다.
export const PAYMENT_PATH = {
   success: '/payments/success',
   fail: '/payments/fail',
   cancel: '/payments/cancel',
} as const;

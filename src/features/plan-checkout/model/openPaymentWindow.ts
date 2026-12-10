import { ApiError } from '@/shared/lib/apiClient';
import { CHUNK_LOAD_FAILED_MESSAGE, isChunkLoadError } from '@/shared/lib/chunkLoadError';
import type { PreparedPayment } from '../types';
import { PAYMENT_PATH } from './paymentPaths';

// 토스의 클라이언트 키는 브라우저에 노출되는 공개 값이다. (시크릿 키는 백엔드만 가진다.)
const TOSS_CLIENT_KEY = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY ?? '';

// 구매자가 토스 결제창을 스스로 닫았는지
export function isPaymentWindowClosed(error: unknown): boolean {
   return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      (error.code === 'USER_CANCEL' || error.code === 'PAY_PROCESS_CANCELED')
   );
}

// 결제창을 연다. 결제를 마치면 브라우저가 결제 복귀 주소로 이동하므로, 보통은 이 함수 뒤에 이어지는 일이 없다.
// 토스의 PC 결제창은 이 화면 위에 뜨며, 닫으면 오류(USER_CANCEL)가 난다.
export async function openPaymentWindow(payment: PreparedPayment): Promise<void> {
   if (payment.method === 'KAKAOPAY') {
      // 카카오페이는 서버가 준 결제창 주소로 이동한다. 돌아올 주소는 서버 설정이다.
      const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
      window.location.assign(mobile ? payment.redirectMobileUrl : payment.redirectPcUrl);
      return;
   }

   if (!TOSS_CLIENT_KEY) {
      console.error(
         'NEXT_PUBLIC_TOSS_CLIENT_KEY 가 설정되지 않았어요. .env.local 을 확인해주세요.',
      );
      throw new ApiError('TOSS_KEY_MISSING', '지금은 토스로 결제할 수 없어요');
   }

   // 토스 SDK는 결제 버튼을 눌렀을 때 받는다. (요금제·결제 화면을 처음 열 때 받는 코드에서 빼 둔다.)
   // 화면을 열어 둔 사이 새 버전이 배포됐거나 통신이 잠깐 끊기면 받지 못한다. 새로고침하면 풀리므로 그렇게 안내한다.
   const { ANONYMOUS, loadTossPayments } = await import('@tosspayments/tosspayments-sdk').catch(
      (error: unknown) => {
         if (isChunkLoadError(error))
            throw new ApiError('CHUNK_LOAD_FAILED', CHUNK_LOAD_FAILED_MESSAGE);
         throw error;
      },
   );
   const toss = await loadTossPayments(TOSS_CLIENT_KEY);
   await toss.payment({ customerKey: ANONYMOUS }).requestPayment({
      method: 'CARD',
      amount: { currency: 'KRW', value: payment.amount },
      orderId: payment.orderId,
      orderName: payment.orderName,
      successUrl: `${window.location.origin}${PAYMENT_PATH.success}`,
      failUrl: `${window.location.origin}${PAYMENT_PATH.fail}`,
   });
}

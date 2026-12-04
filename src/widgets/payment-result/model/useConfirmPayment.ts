import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { refreshPlan } from '@/entities/plan';
import {
   clearPendingOrder,
   confirmPaymentOnce,
   type ConfirmedPayment,
} from '@/features/plan-checkout';
import { ApiError, toApiError } from '@/shared/lib/apiClient';
import { formatDotDate, getTodayKst, parseIsoDate, toIsoDate } from '@/shared/lib/date';
import { useToast } from '@/shared/ui/toastContext';
import { readReturn } from './readReturn';

// 결제가 끝나면 이동할 곳. 마이페이지의 결제 내역이다. (마이페이지 메뉴의 경로와 같아야 한다.)
const PAYMENT_DONE_PATH = '/mypage/payments';

// retry: 같은 주문을 다시 확인하면 될 수 있음 / restart: 이 결제는 끝났으므로 요금제부터 다시 /
// contact: 승인이 취소됐고 문의가 필요할 수 있어 다시 결제를 권하지 않음
export type FailureKind = 'retry' | 'restart' | 'contact';

export interface ConfirmFailure {
   kind: FailureKind;
   message: string;
}

function classify(error: ApiError): FailureKind {
   if (error.code === 'PAYMENT-ACTIVATION-FAILED') return 'contact';
   if (error.code === 'PAYMENT-IN-PROGRESS') return 'retry';
   // 응답을 받지 못했거나 서버 쪽 문제면 결제가 어떻게 됐는지 알 수 없으므로 다시 확인하게 한다.
   if (error.status === undefined) {
      return error.code === 'PAYMENT_RETURN_INVALID' ? 'restart' : 'retry';
   }
   return error.status >= 500 ? 'retry' : 'restart';
}

function describeDone({ planName, startDate, endDate }: ConfirmedPayment): string {
   const start = parseIsoDate(startDate);
   const end = parseIsoDate(endDate);
   if (!start || !end) return `${planName} 플랜 결제가 완료됐어요`;
   // 남은 이용권 뒤에 이어지는 결제는 아직 시작하지 않았다.
   if (startDate > toIsoDate(getTodayKst())) {
      return `${planName} 이용권을 결제했어요.\n${formatDotDate(start)}부터 ${formatDotDate(end)}까지 이용할 수 있어요`;
   }
   return `${planName} 플랜을 시작했어요.\n${formatDotDate(end)}까지 이용할 수 있어요`;
}

// 결제창에서 돌아온 화면의 승인 처리. 성공하면 안내를 띄우고 결제 내역으로 옮겨 가며, 실패하면 이유를 돌려준다.
export function useConfirmPayment() {
   const router = useRouter();
   const toast = useToast();
   const query = useSearchParams().toString();
   const [attempt, setAttempt] = useState(0);
   const [settled, setSettled] = useState<{ attempt: number; failure: ConfirmFailure } | null>(
      null,
   );

   useEffect(() => {
      let ignore = false;

      const finish = (message: string) => {
         clearPendingOrder();
         void refreshPlan();
         toast.show(message, { tone: 'success' });
         router.replace(PAYMENT_DONE_PATH);
      };

      const payload = readReturn(new URLSearchParams(query));
      const request = payload
         ? confirmPaymentOnce(payload)
         : Promise.reject(new ApiError('PAYMENT_RETURN_INVALID', '결제 정보를 확인할 수 없어요'));

      request
         .then((payment) => {
            if (!ignore) finish(describeDone(payment));
         })
         .catch((caught: unknown) => {
            if (ignore) return;
            const error = toApiError(caught);
            // 이미 승인된 주문이다. (승인 뒤에 새로고침한 경우 등) 성공으로 본다.
            if (error.code === 'PAYMENT-ALREADY-PROCESSED') {
               finish('결제가 완료됐어요');
               return;
            }
            const kind = classify(error);
            if (kind !== 'retry') clearPendingOrder();
            setSettled({ attempt, failure: { kind, message: error.message } });
         });

      return () => {
         ignore = true;
      };
   }, [query, attempt, router, toast]);

   const retry = useCallback(() => setAttempt((count) => count + 1), []);

   // 지금 시도의 결과가 아직 없으면 확인하는 중이다.
   const failure = settled?.attempt === attempt ? settled.failure : null;
   return { failure, retry };
}

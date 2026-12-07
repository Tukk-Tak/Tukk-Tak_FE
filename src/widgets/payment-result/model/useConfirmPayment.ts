import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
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

interface DoneMessage {
   title: string;
   description?: string;
}

function describeDone({ planName, startDate, endDate }: ConfirmedPayment): DoneMessage {
   const start = parseIsoDate(startDate);
   const end = parseIsoDate(endDate);
   if (!start || !end) return { title: `${planName} 플랜 결제가 완료됐어요` };
   // 남은 이용권 뒤에 이어지는 결제(연장)는 아직 시작하지 않았다. 새 종료일을 제목에, 시작일을 설명에 둔다.
   if (startDate > toIsoDate(getTodayKst())) {
      return {
         title: `${planName} 플랜을 연장했어요 · 새 종료일 ${formatDotDate(end)}`,
         description: `${formatDotDate(start)}부터 이어서 적용돼요`,
      };
   }
   return {
      title: `${planName} 플랜을 시작했어요`,
      description: `${formatDotDate(end)}까지 이용할 수 있어요`,
   };
}

// 결제창에서 돌아온 화면의 승인 처리. 성공하면 안내를 띄우고 결제 내역으로 옮겨 가며, 실패하면 이유를 돌려준다.
export function useConfirmPayment() {
   const router = useRouter();
   const toast = useToast();
   const query = useSearchParams().toString();
   const [attempt, setAttempt] = useState(0);
   // 어느 주소(query)의 몇 번째 시도가 실패했는지 함께 담는다. 다른 주문의 실패가 확인 중인 화면에 보이지 않게 하려는 것이다.
   const [settled, setSettled] = useState<{
      query: string;
      attempt: number;
      failure: ConfirmFailure;
   } | null>(null);

   useEffect(() => {
      let ignore = false;

      // 주문 기록 정리와 플랜 갱신은 화면을 떠나도 해야 해서 confirmPaymentOnce가 한다. 여기서는 안내와 이동만 한다.
      const finish = ({ title, description }: DoneMessage) => {
         toast.show(title, { tone: 'success', description });
         router.replace(PAYMENT_DONE_PATH);
      };

      const params = new URLSearchParams(query);
      const payload = readReturn(params);
      // 주문번호를 적어 둔 기록에서 찾았으면 주소에도 남긴다. 승인되면 기록을 지우므로, 같은 주소를 다시 열어도 어느 주문인지 알 수 있게 한다.
      // 주소가 바뀌어 이 이펙트가 다시 돌아도 승인 요청은 confirmPaymentOnce가 한 번만 보낸다.
      if (payload && !params.has('orderId')) {
         params.set('orderId', payload.orderId);
         window.history.replaceState(null, '', `${window.location.pathname}?${params}`);
      }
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
               finish({ title: '결제가 완료됐어요' });
               return;
            }
            const kind = classify(error);
            if (kind !== 'retry' && payload) clearPendingOrder(payload.orderId);
            setSettled({ query, attempt, failure: { kind, message: error.message } });
         });

      return () => {
         ignore = true;
      };
   }, [query, attempt, router, toast]);

   const retry = useCallback(() => setAttempt((count) => count + 1), []);

   // 지금 시도의 결과가 아직 없으면 확인하는 중이다.
   const failure = settled?.query === query && settled.attempt === attempt ? settled.failure : null;
   return { failure, retry };
}

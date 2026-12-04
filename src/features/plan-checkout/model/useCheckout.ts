import { useCallback, useEffect, useState } from 'react';
import type { PaidPlanName } from '@/shared/config/plans';
import { isUnauthorizedError, toApiError } from '@/shared/lib/apiClient';
import { useSingleFlight } from '@/shared/lib/useSingleFlight';
import { preparePayment } from '../api/preparePayment';
import type { PaymentMethod } from '../types';
import { isPaymentWindowClosed, openPaymentWindow } from './openPaymentWindow';
import { savePendingOrder } from './pendingOrder';
import { clampMonths, isValidMonths } from './period';
import { useQuote } from './useQuote';

export interface CheckoutNotice {
   // hint: 사용자가 결제창을 닫은 것처럼 오류가 아닌 안내
   tone: 'hint' | 'error';
   message: string;
}

// 토스 SDK의 오류는 message에 안내 문구를 담아 준다.
function describeFailure(error: unknown): CheckoutNotice | null {
   if (isPaymentWindowClosed(error)) {
      return { tone: 'hint', message: '결제를 취소했어요.\n필요하면 다시 시도해주세요' };
   }
   // 로그인이 만료된 경우는 apiClient가 이미 안내한다.
   if (isUnauthorizedError(error)) return null;
   if (error instanceof Error && 'code' in error && error.message) {
      return { tone: 'error', message: error.message };
   }
   return { tone: 'error', message: toApiError(error).message };
}

// 결제 모달의 입력 상태와 제출을 맡는다.
// 개월 수는 입력 도중 비우거나 범위를 벗어난 값도 잠시 허용하려고 문자열로 들고 있다가, 칸을 벗어날 때 1~24로 맞춘다.
// 제출하면 결제를 준비하고 결제창을 연다. 승인은 결제창에서 돌아온 화면이 한다.
export function useCheckout(tier: PaidPlanName) {
   const [monthsText, setMonthsText] = useState('1');
   const [method, setMethod] = useState<PaymentMethod | null>(null);
   const [agreed, setAgreed] = useState(false);
   const [notice, setNotice] = useState<CheckoutNotice | null>(null);
   // 결제창으로 이동하기 시작했으면 페이지가 바뀔 때까지 제출 중 상태를 유지한다. (결제가 한 번 더 준비되는 것을 막는다.)
   const [leaving, setLeaving] = useState(false);
   const { run, pending } = useSingleFlight();

   const parsed = /^\d+$/.test(monthsText) ? Number(monthsText) : Number.NaN;
   // 유효하지 않은 값이면 null이다. (요약과 결제 버튼은 유효한 개월 수일 때만 보여 주고 활성화한다.)
   const months = isValidMonths(parsed) ? parsed : null;
   const quote = useQuote(tier, months);
   const submitting = pending || leaving;
   const shownAmount = quote.quote?.amount ?? null;
   const retryQuote = quote.retry;
   const canSubmit = shownAmount !== null && method !== null && agreed && !submitting;

   // 결제창에서 브라우저의 뒤로 가기로 돌아오면, 떠나기 전의 화면이 그대로 살아날 수 있다. (bfcache)
   useEffect(() => {
      const handlePageShow = (event: PageTransitionEvent) => {
         if (event.persisted) setLeaving(false);
      };
      window.addEventListener('pageshow', handlePageShow);
      return () => window.removeEventListener('pageshow', handlePageShow);
   }, []);

   const changeMonthsText = (raw: string) => {
      // 숫자만 받고, 최대 24(두 자리)까지만 입력할 수 있게 한다.
      setMonthsText(raw.replace(/\D/g, '').slice(0, 2));
      setNotice(null);
   };

   const stepMonths = (delta: number) => {
      setMonthsText(String(clampMonths((Number.isNaN(parsed) ? 1 : parsed) + delta)));
      setNotice(null);
   };

   const normalizeMonths = () => {
      setMonthsText(String(clampMonths(parsed)));
   };

   const selectMethod = (next: PaymentMethod) => {
      setMethod(next);
      setNotice(null);
   };

   const changeAgreed = (next: boolean) => {
      setAgreed(next);
      setNotice(null);
   };

   const submit = useCallback(async () => {
      if (months === null || method === null || !agreed || shownAmount === null) return;

      setNotice(null);
      await run(async () => {
         try {
            const payment = await preparePayment({ method, planName: tier, months });
            // 화면에서 본 금액과 다르면 결제창을 열지 않는다. 새 금액을 다시 받아 보여 주고, 사용자가 다시 누르게 한다.
            if (payment.amount !== shownAmount) {
               retryQuote();
               setNotice({
                  tone: 'error',
                  message: '결제 금액이 바뀌었어요.\n새 금액을 확인한 뒤 다시 결제해주세요',
               });
               return;
            }
            const saved = savePendingOrder({ orderId: payment.orderId, method });
            // 적어 두지 못한 채 카카오페이로 떠나면, 돌아왔을 때 어느 주문인지 몰라 승인하지 못할 수 있다.
            if (!saved && method === 'KAKAOPAY') {
               setNotice({
                  tone: 'error',
                  message:
                     '브라우저 저장소를 쓸 수 없어 카카오페이 결제를 시작하지 못했어요.\n저장소 차단을 풀거나 토스를 이용해주세요',
               });
               return;
            }
            await openPaymentWindow(payment);
            setLeaving(true);
         } catch (error) {
            setNotice(describeFailure(error));
         }
      });
   }, [run, tier, months, method, agreed, shownAmount, retryQuote]);

   return {
      monthsText,
      months,
      method,
      agreed,
      notice,
      quote,
      submitting,
      canSubmit,
      changeMonthsText,
      stepMonths,
      normalizeMonths,
      selectMethod,
      changeAgreed,
      submit,
   };
}

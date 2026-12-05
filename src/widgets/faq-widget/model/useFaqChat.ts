import { useCallback, useRef, useState } from 'react';
import { getFaqAnswer } from '@/entities/faq/api/getFaqAnswer';
import { toApiError } from '@/shared/lib/apiClient';
import type { FaqQuestion, FaqQuestionId } from './questions';

// menu: 처음의 질문 목록 / answer: 고른 질문과 답변 / contact: 다른 문의 방법
export type FaqView =
   { type: 'menu' } | { type: 'answer'; question: FaqQuestion } | { type: 'contact' };

export type FaqAnswer =
   { status: 'loading' } | { status: 'ready'; text: string } | { status: 'error'; message: string };

// 도우미의 보고 있는 화면과 받아 온 답변. 창을 닫았다 열거나 페이지를 옮겨도 이어지도록 창보다 바깥에서 쓴다.
export function useFaqChat() {
   const [view, setView] = useState<FaqView>({ type: 'menu' });
   const [answers, setAnswers] = useState<Partial<Record<FaqQuestionId, FaqAnswer>>>({});
   // 받는 중이거나 받아 둔 질문. 같은 질문을 겹쳐 보내거나 다시 받지 않게 한다. (실패하면 빠져서 다시 보낼 수 있다.)
   const requested = useRef(new Set<FaqQuestionId>());

   const load = useCallback((question: FaqQuestion) => {
      const { id, text } = question;
      if (requested.current.has(id)) return;
      requested.current.add(id);

      const save = (answer: FaqAnswer) => setAnswers((prev) => ({ ...prev, [id]: answer }));
      save({ status: 'loading' });
      getFaqAnswer(text)
         .then((answer) => save({ status: 'ready', text: answer }))
         .catch((caught: unknown) => {
            requested.current.delete(id);
            save({ status: 'error', message: toApiError(caught).message });
         });
   }, []);

   const ask = useCallback(
      (question: FaqQuestion) => {
         setView({ type: 'answer', question });
         load(question);
      },
      [load],
   );

   const showMenu = useCallback(() => setView({ type: 'menu' }), []);
   const showContact = useCallback(() => setView({ type: 'contact' }), []);

   return { view, answers, ask, retry: load, showMenu, showContact };
}

export type FaqChat = ReturnType<typeof useFaqChat>;

'use client';

import { ArrowLeft, Sparkles, X } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { LoginRequiredModal } from '@/shared/ui/LoginRequiredModal';
import { ScrollArea } from '@/shared/ui/ScrollArea';
import type { FaqQuestion } from '../model/questions';
import type { FaqChat } from '../model/useFaqChat';
import { AnswerView } from './AnswerView';
import { ContactView } from './ContactView';
import { MenuView } from './MenuView';

const FOOTER_BUTTON_CLASS =
   'cursor-pointer rounded text-sm font-semibold text-brand-orange hover:underline';

interface FaqPanelProps {
   id: string;
   chat: FaqChat;
   // 닫기 버튼·Esc로 닫는다.
   onClose: () => void;
   // 바로가기로 이동하면서 닫는다.
   onNavigate: () => void;
}

// 도우미 창. 화면 전체를 막지 않는 대화 상자라서, 열어 둔 채 페이지를 계속 쓸 수 있다.
export function FaqPanel({ id, chat, onClose, onNavigate }: FaqPanelProps) {
   const panelRef = useRef<HTMLDivElement>(null);
   const [loginPrompt, setLoginPrompt] = useState(false);
   const { view } = chat;
   const viewKey = view.type === 'answer' ? view.question.id : view.type;

   // 열 때, 그리고 화면을 바꿔 누른 버튼이 사라졌을 때 포커스를 창에 둔다. (Esc와 키보드 이동이 이어지게 한다.)
   useEffect(() => {
      const panel = panelRef.current;
      if (panel && !panel.contains(document.activeElement)) panel.focus();
   }, [viewKey]);

   // 다시 시도를 누르면 그 버튼은 사라지는데 화면(viewKey)은 그대로라, 누르는 자리에서 포커스를 창으로 옮긴다.
   // (답변 상태가 바뀔 때마다 가져오면, 창을 열어 둔 채 페이지를 쓰는 사용자의 포커스까지 빼앗게 된다.)
   const retry = (question: FaqQuestion) => {
      panelRef.current?.focus();
      chat.retry(question);
   };

   const handleKeyDown = (event: KeyboardEvent) => {
      // 로그인 안내가 떠 있는 동안의 Esc는 안내가 맡는다.
      if (event.key === 'Escape' && !loginPrompt) onClose();
   };

   return (
      <>
         <div
            ref={panelRef}
            id={id}
            role="dialog"
            aria-label="뚝딱 도우미"
            tabIndex={-1}
            onKeyDown={handleKeyDown}
            // 좁은 화면에서는 양옆에 맞춰 펼친다. 높이는 헤더를 가리지 않는 만큼까지만 쓴다.
            className="fixed inset-x-4 bottom-20 z-40 flex h-130 max-h-[calc(100dvh-var(--header-height)-6rem)] flex-col overflow-hidden rounded-2xl border border-brand-line bg-white shadow-card outline-none sm:inset-x-auto sm:right-6 sm:bottom-24 sm:max-h-[calc(100dvh-var(--header-height)-7rem)] sm:w-90"
         >
            <div className="flex shrink-0 items-center gap-3 bg-brand-orange-light px-4 py-4">
               <span
                  aria-hidden
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-orange text-white"
               >
                  <Sparkles className="size-4.5" />
               </span>
               <div className="min-w-0 flex-1">
                  <h2 className="text-sm font-bold text-brand-brown">뚝딱 도우미</h2>
                  <p className="text-xs text-black/50">궁금한 걸 골라보세요</p>
               </div>
               <button
                  type="button"
                  aria-label="도우미 닫기"
                  onClick={onClose}
                  className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-black/60 hover:bg-black/5"
               >
                  <X aria-hidden className="size-4.5" />
               </button>
            </div>

            <div aria-live="polite" className="flex min-h-0 flex-1 flex-col">
               {/* key: 화면이 바뀌면 맨 위부터 보여 준다. */}
               <ScrollArea
                  key={viewKey}
                  className="min-h-0 flex-1"
                  contentClassName="flex flex-col items-start gap-3 p-4"
               >
                  {view.type === 'menu' && <MenuView chat={chat} />}
                  {view.type === 'answer' && (
                     <AnswerView
                        chat={chat}
                        question={view.question}
                        onRetry={() => retry(view.question)}
                        onNavigate={onNavigate}
                     />
                  )}
                  {view.type === 'contact' && (
                     <ContactView
                        onNavigate={onNavigate}
                        onLoginRequired={() => setLoginPrompt(true)}
                     />
                  )}
               </ScrollArea>
            </div>

            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-brand-line bg-brand-orange-light px-4 py-3">
               {view.type === 'contact' ? (
                  <button
                     type="button"
                     onClick={chat.showMenu}
                     className={`${FOOTER_BUTTON_CLASS} flex items-center gap-1`}
                  >
                     <ArrowLeft aria-hidden className="size-4" />
                     질문 목록으로
                  </button>
               ) : (
                  <>
                     <span className="text-xs text-black/50">찾는 답이 없나요?</span>
                     <button
                        type="button"
                        onClick={chat.showContact}
                        className={FOOTER_BUTTON_CLASS}
                     >
                        다른 문의 방법 보기
                     </button>
                  </>
               )}
            </div>
         </div>

         {loginPrompt && <LoginRequiredModal onCancel={() => setLoginPrompt(false)} />}
      </>
   );
}

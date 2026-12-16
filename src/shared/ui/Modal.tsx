'use client';

import { X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ScrollArea } from './ScrollArea';

interface ModalProps {
   // 화면에 보이는 제목 요소(children 안)의 id. 스크린 리더가 모달 이름으로 읽는다.
   titleId: string;
   onClose: () => void;
   // 입력 중인 값을 잃지 않도록 배경을 눌러도 닫히지 않는 것이 기본이다. (Esc와 X 버튼은 항상 닫는다.)
   closeOnBackdrop?: boolean;
   // 모달 안에 닫는 버튼이 이미 있으면(예: 확인 모달의 "계속 작성") X 버튼을 숨길 수 있다. Esc로는 여전히 닫힌다.
   showCloseButton?: boolean;
   className?: string;
   children: ReactNode;
}

// 지금 열려 있는 모달들(열린 순서). 모달 위에 모달이 겹쳐 열릴 수 있으므로(예: 확인 모달이 열린 채로 다른 안내 모달이 뜸),
// 키보드 처리(Esc·Tab 포커스 가두기)는 맨 위 모달만 한다. 아래 모달까지 처리하면 서로 포커스를 빼앗고, Esc로 아래 모달이 닫힌다.
const openModals: object[] = [];

const FOCUSABLE =
   'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// 화면 중앙에 뜨는 공용 모달. 열려 있는 동안 포커스를 모달 안에 가두고, 닫으면 열기 전 위치로 되돌린다.
// 렌더링 여부(열림/닫힘)는 호출하는 쪽이 정한다. (열 때마다 안의 상태가 새로 시작된다.)
export function Modal({
   titleId,
   onClose,
   closeOnBackdrop = false,
   showCloseButton = true,
   className = '',
   children,
}: ModalProps) {
   const dialogRef = useRef<HTMLDivElement>(null);
   const closeRef = useRef(onClose);

   useEffect(() => {
      closeRef.current = onClose;
   });

   useEffect(() => {
      const dialog = dialogRef.current;
      if (!dialog) return;

      const previouslyFocused = document.activeElement as HTMLElement | null;
      const self = {};
      openModals.push(self);
      // 처음에는 모달 자체에 포커스를 둔다. (첫 입력 칸에 바로 키보드가 열리지 않게 한다.)
      dialog.focus();

      const handleKeyDown = (event: KeyboardEvent) => {
         if (openModals[openModals.length - 1] !== self) return;
         if (event.key === 'Escape') {
            event.stopPropagation();
            closeRef.current();
            return;
         }
         if (event.key !== 'Tab') return;

         const focusable = [...dialog.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
            (element) => element.offsetParent !== null,
         );
         if (focusable.length === 0) {
            event.preventDefault();
            return;
         }
         const first = focusable[0];
         const last = focusable[focusable.length - 1];
         const active = document.activeElement;
         // 포커스가 모달 밖에 있으면(예: 포커스된 버튼이 비활성화되어 포커스가 body로 빠졌을 때) 모달 안으로 되돌린다.
         if (!active || !dialog.contains(active)) {
            event.preventDefault();
            (event.shiftKey ? last : first).focus();
            return;
         }
         if (event.shiftKey && (active === first || active === dialog)) {
            event.preventDefault();
            last.focus();
         } else if (!event.shiftKey && active === last) {
            event.preventDefault();
            first.focus();
         }
      };

      document.addEventListener('keydown', handleKeyDown);
      return () => {
         document.removeEventListener('keydown', handleKeyDown);
         openModals.splice(openModals.indexOf(self), 1);
         previouslyFocused?.focus?.();
      };
   }, []);

   return createPortal(
      <div className="fixed inset-0 z-50 bg-black/40">
         {/* 모달이 화면보다 길면 이 안에서 스크롤된다. 포커스는 아래에서 직접 가두므로 스크롤 영역은 Tab으로 멈추지 않게 한다. */}
         <ScrollArea
            className="size-full"
            contentClassName="flex min-h-full flex-col"
            focusable={false}
         >
            <div
               className="flex flex-1 items-center justify-center p-4"
               onMouseDown={(event) => {
                  if (closeOnBackdrop && event.target === event.currentTarget) closeRef.current();
               }}
            >
               <div
                  ref={dialogRef}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby={titleId}
                  tabIndex={-1}
                  className={`relative my-auto w-full rounded-2xl bg-white shadow-card outline-none ${className}`}
               >
                  {showCloseButton && (
                     <button
                        type="button"
                        aria-label="닫기"
                        onClick={() => closeRef.current()}
                        className="absolute top-5 right-5 z-10 flex size-8 cursor-pointer items-center justify-center rounded-full text-black/60 hover:bg-black/5 hover:text-black"
                     >
                        <X className="size-5" />
                     </button>
                  )}
                  {children}
               </div>
            </div>
         </ScrollArea>
      </div>,
      document.body,
   );
}

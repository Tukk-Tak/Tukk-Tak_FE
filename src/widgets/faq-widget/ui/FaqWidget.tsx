'use client';

import { ChevronDown } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { isFaqPage } from '../model/isFaqPage';
import { useFaqChat } from '../model/useFaqChat';
import { FaqPanel } from './FaqPanel';
import { HelperIcon } from './HelperIcon';

// 화면 오른쪽 아래의 뚝딱 도우미(FAQ). 버튼을 누르면 창이 열린다.
export function FaqWidget() {
   const visible = isFaqPage(usePathname());
   const panelId = useId();
   const buttonRef = useRef<HTMLButtonElement>(null);
   const [open, setOpen] = useState(false);
   const chat = useFaqChat();

   // 도우미가 없는 화면으로 옮겨 가면 닫아 둔다. (돌아왔을 때 창이 저절로 열려 있지 않게)
   useEffect(() => {
      if (!visible) setOpen(false);
   }, [visible]);

   // 창이 열려 있는 동안 html에 표시를 남긴다. 오른쪽 아래의 백그라운드 토스트가 이 표시를 보고 창 옆으로 비켜 뜬다.
   // (토스트는 shared에 있어서 이 위젯을 가져다 쓸 수 없으므로, 화면에 남긴 표시로 알린다.)
   const panelShown = visible && open;
   useEffect(() => {
      if (!panelShown) return;
      const root = document.documentElement;
      root.dataset.faqOpen = '';
      return () => {
         delete root.dataset.faqOpen;
      };
   }, [panelShown]);

   if (!visible) return null;

   const close = () => {
      setOpen(false);
      buttonRef.current?.focus();
   };

   return (
      <>
         {open && (
            <FaqPanel id={panelId} chat={chat} onClose={close} onNavigate={() => setOpen(false)} />
         )}

         {/* 모달(z-50)과 토스트보다 아래에 둔다. */}
         <div className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6">
            <button
               ref={buttonRef}
               type="button"
               aria-label={open ? '도우미 닫기' : '도움이 필요하세요? 뚝딱 도우미 열기'}
               aria-haspopup="dialog"
               aria-expanded={open}
               aria-controls={open ? panelId : undefined}
               onClick={() => setOpen((prev) => !prev)}
               // 좁은 화면에서는 본문의 버튼을 덜 가리도록 작게 둔다. (창의 아래 위치도 이 크기에 맞춘다.)
               className="peer flex size-12 sm:size-14 cursor-pointer items-center justify-center rounded-full bg-brand-orange text-white shadow-lg transition-colors outline-none hover:bg-brand-orange-hover focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2"
            >
               {open ? (
                  <ChevronDown aria-hidden className="size-6" />
               ) : (
                  <HelperIcon className="size-6" />
               )}
            </button>
            {!open && (
               // 마우스를 올리거나 키보드로 이동했을 때만 보이는 안내. 같은 말이 버튼 이름에 있어서 읽어 주지 않는다.
               <span
                  aria-hidden
                  className="pointer-events-none invisible absolute top-1/2 right-full mr-3 -translate-y-1/2 rounded-full border border-brand-line bg-white px-4 py-2 text-sm font-bold whitespace-nowrap text-brand-brown opacity-0 shadow-card transition-opacity peer-hover:visible peer-hover:opacity-100 peer-focus-visible:visible peer-focus-visible:opacity-100"
               >
                  도움이 필요하세요?
               </span>
            )}
         </div>
      </>
   );
}

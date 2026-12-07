'use client';

import { CircleAlert } from 'lucide-react';
import { useId } from 'react';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

interface DiscardDraftModalProps {
   onApply: () => void;
   onDiscard: () => void;
   // Esc로 닫으면 아무것도 하지 않고 초안 확인 화면에 남는다.
   onClose: () => void;
}

// [적용하지 않기]를 눌렀을 때의 확인. 초안을 버리고 빈 템플릿으로 시작하면 이미 쓴 AI 횟수가 돌아오지 않는다는 점을 알린다.
// 실수로 초안을 잃지 않도록 눈에 띄는 쪽(왼쪽)은 "초안 적용하기"이다.
export function DiscardDraftModal({ onApply, onDiscard, onClose }: DiscardDraftModalProps) {
   const titleId = useId();

   return (
      <Modal titleId={titleId} onClose={onClose} showCloseButton={false} className="max-w-lg">
         <div className="px-8 py-9">
            <span className="flex size-14 items-center justify-center rounded-full bg-brand-orange-light text-brand-orange">
               <CircleAlert aria-hidden className="size-6" />
            </span>
            <h2 id={titleId} className="mt-6 text-2xl font-bold text-black">
               초안 없이 시작할까요?
            </h2>
            <p className="mt-3 text-sm break-keep whitespace-pre-line text-black/60">
               {'초안 없이 빈 템플릿으로 시작해요.\n이미 사용된 AI 횟수 1회는 돌아오지 않습니다.'}
            </p>
            <div className="mt-8 grid grid-cols-2 gap-2">
               <Button size="form" onClick={onApply} className="w-full">
                  초안 적용하기
               </Button>
               <Button size="form" variant="outline" onClick={onDiscard} className="w-full">
                  적용하지 않기
               </Button>
            </div>
         </div>
      </Modal>
   );
}

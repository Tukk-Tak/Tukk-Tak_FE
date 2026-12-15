'use client';

import { Check, ExternalLink } from 'lucide-react';
import { useId, useState } from 'react';
import { isHttpUrl } from '@/entities/block';
import { copyText } from '@/shared/lib/copyText';
import { Button, buttonClassName } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';
import { useToast } from '@/shared/ui/toastContext';

interface DeployCompleteModalProps {
   url: string;
   onClose: () => void;
   // 커뮤니티 글쓰기로 이어 간다. 넘기지 않으면 버튼을 보여 주지 않는다.
   onShare?: () => void;
   // 글쓰기로 넘길 사이트 사진을 만드는 중이거나 이동하는 중
   sharing?: boolean;
}

// 배포에 성공한 뒤 공개 주소를 알려 주는 모달. 열려 있을 때만 렌더링한다.
export function DeployCompleteModal({
   url,
   onClose,
   onShare,
   sharing = false,
}: DeployCompleteModalProps) {
   const titleId = useId();
   const toast = useToast();
   const [copied, setCopied] = useState(false);

   const copy = async () => {
      if (await copyText(url)) setCopied(true);
      else toast.show('복사하지 못했어요. 주소를 직접 선택해 주세요', { tone: 'error' });
   };

   return (
      <Modal titleId={titleId} onClose={onClose} className="max-w-md">
         <div className="px-7 py-8 text-center">
            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-state-success/10 text-state-success">
               <Check aria-hidden className="size-7" />
            </span>
            <h2 id={titleId} className="mt-4 text-xl font-bold text-black">
               배포가 완료됐어요
            </h2>
            <p className="mt-2 text-sm break-keep text-black/60">
               이제 누구나 우리 가게 소개 페이지를 볼 수 있어요.
            </p>

            <div className="mt-5 flex items-center gap-2 rounded-xl bg-field-readonly py-2 pr-2 pl-4">
               <span className="min-w-0 flex-1 text-left text-sm break-all text-black/80 select-all">
                  {url}
               </span>
               <Button variant="outline" size="inline" className="shrink-0 gap-1" onClick={copy}>
                  {copied ? '복사됨' : '주소 복사'}
                  {copied && <Check aria-hidden className="size-3.5" />}
               </Button>
            </div>

            {isHttpUrl(url) && (
               <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClassName('form', 'mt-4 w-full gap-1.5')}
               >
                  사이트 보기
                  <ExternalLink aria-hidden className="size-4" />
               </a>
            )}
            {onShare && (
               <>
                  <Button
                     variant="outline"
                     size="form"
                     className="mt-2 w-full"
                     disabled={sharing}
                     onClick={onShare}
                  >
                     {sharing ? '사이트 사진을 준비하고 있어요…' : '커뮤니티에 소개하기'}
                  </Button>
                  <p className="mt-3 text-xs break-keep text-black/50">
                     커뮤니티에 소개하면 다른 사장님들이 우리 가게를 볼 수 있어요.
                  </p>
               </>
            )}
         </div>
      </Modal>
   );
}

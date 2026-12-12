'use client';

import { Loader2, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { useId, useState } from 'react';
import { useSiteList } from '@/entities/site';
import { getPublicSitePath } from '@/shared/config/routes';
import { isUnauthorizedError } from '@/shared/lib/apiClient';
import { useSingleFlight } from '@/shared/lib/useSingleFlight';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';
import { deploySite, type DeployResult } from '../api/deploySite';
import { toSubmitError, type SubmitError } from '../model/useDeployForm';

interface RedeployModalProps {
   siteId: number;
   onClose: () => void;
   onPreview: () => void; // 모달을 닫고 에디터를 미리보기로 바꾼다.
   onRedeployed: (result: DeployResult) => void;
}

// 배포한 사이트에 저장한 수정을 반영하는 모달. 열려 있을 때만 렌더링하고, 반영하는 동안에는 닫히지 않는다.
// 같은 사이트와 링크명으로 배포를 다시 요청하면 공개 내용이 바뀐다.
export function RedeployModal({ siteId, onClose, onPreview, onRedeployed }: RedeployModalProps) {
   const titleId = useId();
   // 링크명은 상세 조회에는 없고 목록 조회에만 있다.
   const { state, retry } = useSiteList();
   const slug =
      state.status === 'ready'
         ? (state.list.sites.find((site) => site.siteId === siteId)?.slug ?? null)
         : null;
   const { run, pending } = useSingleFlight();
   const [error, setError] = useState<SubmitError | null>(null);

   const redeploy = () => {
      if (!slug) return;
      void run(async () => {
         setError(null);
         try {
            onRedeployed(await deploySite(siteId, slug));
         } catch (caught) {
            // 로그인 만료는 공통 안내가 따로 뜬다.
            if (!isUnauthorizedError(caught)) setError(toSubmitError(caught));
         }
      });
   };

   return (
      <Modal
         titleId={titleId}
         onClose={pending ? () => {} : onClose}
         showCloseButton={!pending}
         className="max-w-md"
      >
         <div className="px-7 py-8 text-center">
            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-brand-orange-light text-brand-orange">
               <RefreshCw aria-hidden className="size-6" />
            </span>
            <h2 id={titleId} className="mt-4 text-xl font-bold text-black">
               수정사항을 반영할까요?
            </h2>
            <p className="mt-2 text-sm break-keep text-black/60">
               반영하면 지금 공개된 사이트가 바뀐 내용으로 업데이트돼요.
            </p>

            <div className="mt-5 rounded-xl bg-field-readonly px-4 py-3 text-left text-sm">
               <div className="flex items-center justify-between gap-3">
                  <span className="text-black/60">공개 주소</span>
                  <span className="flex items-center gap-1.5 text-xs text-state-success">
                     <span aria-hidden className="size-2 rounded-full bg-state-success" />
                     공개 중
                  </span>
               </div>
               <p role="status" className="mt-1.5 font-bold break-all text-black">
                  {slug
                     ? `${window.location.host}${getPublicSitePath(slug)}`
                     : state.status === 'loading'
                       ? '확인 중'
                       : '공개 주소를 불러오지 못했어요'}
               </p>
               {!slug && state.status !== 'loading' && (
                  <button
                     type="button"
                     onClick={retry}
                     className="mt-1 cursor-pointer text-xs text-black/60 underline underline-offset-4"
                  >
                     다시 시도
                  </button>
               )}
            </div>

            {error && (
               <div role="alert" className="mt-3 text-sm break-keep text-state-error">
                  <p>{error.message}</p>
                  {error.link && (
                     <Link
                        href={error.link.href}
                        className="mt-1 inline-block cursor-pointer font-bold underline underline-offset-4"
                     >
                        {error.link.label}
                     </Link>
                  )}
               </div>
            )}

            <Button
               size="form"
               className="mt-5 w-full gap-2"
               disabled={!slug || pending}
               onClick={redeploy}
            >
               {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
               {pending ? '반영 중' : '수정사항 반영하기'}
            </Button>
            <Button
               variant="outline"
               size="form"
               className="mt-2 w-full"
               disabled={pending}
               onClick={onPreview}
            >
               미리보기로 확인
            </Button>
         </div>
      </Modal>
   );
}

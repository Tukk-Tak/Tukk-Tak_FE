'use client';

import { Check, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useId, type FormEvent } from 'react';
import { useSubscription } from '@/entities/plan';
import { getPublicSitePath } from '@/shared/config/routes';
import { Button } from '@/shared/ui/Button';
import { FieldMessage } from '@/shared/ui/FieldMessage';
import { Modal } from '@/shared/ui/Modal';
import type { DeployResult } from '../api/deploySite';
import { SLUG_HINT, SLUG_MAX } from '../model/slug';
import { useDeployForm } from '../model/useDeployForm';
import { DeployConsent } from './DeployConsent';

interface DeployModalProps {
   siteId: number;
   onClose: () => void;
   onPreview: () => void; // 모달을 닫고 에디터를 미리보기로 바꾼다.
   onDeployed: (result: DeployResult) => void;
}

// 주소를 정하고 배포하는 모달. 열려 있을 때만 렌더링한다.
// 중복 확인과 안내 확인을 모두 마쳐야 배포할 수 있고, 배포하는 동안에는 닫히지 않는다.
export function DeployModal({ siteId, onClose, onPreview, onDeployed }: DeployModalProps) {
   const titleId = useId();
   const inputId = useId();
   const messageId = useId();
   const form = useDeployForm(siteId, onDeployed);
   // 모달은 버튼을 눌러야 뜨므로 서버에서 그려지지 않는다. 공개 페이지는 이 화면과 같은 주소(도메인)에 있다.
   const { host, origin } = window.location;

   const submitCheck = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      form.check();
   };

   return (
      <Modal
         titleId={titleId}
         onClose={form.deploying ? () => {} : onClose}
         showCloseButton={!form.deploying}
         className="max-w-md"
      >
         <div className="px-7 py-8">
            <h2 id={titleId} className="px-6 text-center text-xl font-bold text-black">
               사이트 주소를 정해주세요
            </h2>
            <p className="mt-2 text-center text-sm break-keep text-[#79716B]">
               구독을 유지하는 동안 같은 주소를 사용해요.
            </p>

            <form onSubmit={submitCheck} className="mt-5">
               {/* 주소 앞부분·입력 칸·중복확인을 한 테두리 안에 붙인다. 테두리 색이 입력 상태(선택, 오류)를 알려 준다. */}
               <div
                  className={`flex h-11 overflow-hidden rounded-xl border bg-white ${
                     form.slugError
                        ? 'border-state-error'
                        : 'border-brand-line focus-within:border-brand-orange'
                  }`}
               >
                  <label
                     htmlFor={inputId}
                     className="flex max-w-[45%] shrink-0 items-center border-r border-brand-line bg-brand-orange-light px-3 text-sm text-[#79716B]"
                  >
                     <span className="truncate">
                        {host}
                        {getPublicSitePath('')}
                     </span>
                  </label>
                  <input
                     id={inputId}
                     value={form.slug}
                     maxLength={SLUG_MAX}
                     aria-required
                     autoComplete="off"
                     spellCheck={false}
                     aria-invalid={form.slugError !== null || undefined}
                     aria-describedby={messageId}
                     readOnly={form.deploying}
                     onChange={(event) => form.changeSlug(event.target.value)}
                     className="min-w-0 flex-1 px-4 text-sm text-black outline-none placeholder:text-black/25 read-only:bg-field-readonly read-only:text-black/60"
                  />
                  <button
                     type="submit"
                     disabled={form.checking || form.deploying}
                     className="shrink-0 cursor-pointer border-l border-brand-line px-4 text-sm font-medium text-black transition-colors not-disabled:hover:bg-brand-orange-light/40 focus-visible:bg-brand-orange-light disabled:cursor-not-allowed disabled:text-black/30"
                  >
                     중복확인
                  </button>
               </div>
            </form>
            <div id={messageId}>
               {form.slugError ? (
                  <FieldMessage tone="error" className="whitespace-pre-line">
                     {form.slugError}
                  </FieldMessage>
               ) : form.available ? (
                  <FieldMessage tone="success" className="flex items-center gap-1">
                     <Check aria-hidden className="size-3.5" />
                     사용할 수 있는 주소예요
                  </FieldMessage>
               ) : (
                  <FieldMessage className="whitespace-pre-line">{SLUG_HINT}</FieldMessage>
               )}
            </div>
            {form.available && (
               <p className="mt-3 rounded-xl bg-field-readonly px-4 py-3 text-sm break-all text-black/70">
                  {origin}
                  {getPublicSitePath(form.slug)}
               </p>
            )}

            <PublishUsage />

            <div className="mt-4 text-center">
               <button
                  type="button"
                  disabled={form.deploying}
                  onClick={onPreview}
                  className="cursor-pointer text-sm font-medium hover:font-semibold text-[#79716B] hover:text-brand-brown disabled:cursor-not-allowed disabled:text-black/30"
               >
                  미리보기로 한 번 더 확인하기
               </button>
            </div>

            {/* 동의는 배포할 수 있는 주소를 확인한 뒤에 받는다. */}
            {form.available && (
               <div className="mt-4">
                  <DeployConsent
                     checked={form.agreed}
                     disabled={form.deploying}
                     onChange={form.setAgreed}
                  />
               </div>
            )}

            {form.submitError && (
               <div role="alert" className="mt-3 text-sm break-keep text-state-error">
                  <p>{form.submitError.message}</p>
                  {form.submitError.link && (
                     <Link
                        href={form.submitError.link.href}
                        className="mt-1 inline-block cursor-pointer font-bold underline underline-offset-4"
                     >
                        {form.submitError.link.label}
                     </Link>
                  )}
               </div>
            )}

            <Button
               size="form"
               className="mt-5 w-full gap-2"
               disabled={!form.canDeploy}
               onClick={form.deploy}
            >
               {form.deploying && <Loader2 aria-hidden className="size-4 animate-spin" />}
               {form.deploying ? '배포 중' : '배포하기'}
            </Button>
         </div>
      </Modal>
   );
}

// 지금 플랜에서 몇 개까지 배포할 수 있는지 보여 주기만 한다. 배포할 수 있는지는 서버가 판단한다.
function PublishUsage() {
   const { status, subscription } = useSubscription();

   return (
      <div className="mt-5 flex items-center justify-between gap-3 border-y border-brand-line px-3 py-3 text-sm">
         <span className="text-[#79716B]">현재 사용 현황</span>
         <span className="font-semibold text-black">
            {status === 'loading' && '확인 중'}
            {status === 'error' && '불러오지 못했어요'}
            {status === 'ready' &&
               `${subscription.current.planName} · 배포 ${subscription.usage.publishedCount} / ${subscription.limits.publishLimit}개`}
         </span>
      </div>
   );
}

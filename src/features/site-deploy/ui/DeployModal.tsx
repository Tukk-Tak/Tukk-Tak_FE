'use client';

import { Check, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useId, type FormEvent } from 'react';
import { useSubscription } from '@/entities/plan';
import { getPublicSitePath } from '@/shared/config/routes';
import { Button } from '@/shared/ui/Button';
import { FieldMessage } from '@/shared/ui/FieldMessage';
import { Input } from '@/shared/ui/Input';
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
            <h2 id={titleId} className="pr-8 text-xl font-bold text-black">
               사이트 주소를 정해주세요
            </h2>
            <p className="mt-2 text-sm break-keep text-black/60">
               구독을 유지하는 동안 같은 주소를 사용해요.
            </p>

            <form onSubmit={submitCheck} className="mt-5">
               <label htmlFor={inputId} className="mb-1.5 block text-xs text-black/60">
                  {host}
                  {getPublicSitePath('')}
               </label>
               <div className="flex gap-2">
                  <Input
                     id={inputId}
                     value={form.slug}
                     maxLength={SLUG_MAX}
                     placeholder="cafe-name"
                     autoComplete="off"
                     spellCheck={false}
                     invalid={form.slugError !== null}
                     aria-describedby={messageId}
                     readOnly={form.deploying}
                     onChange={(event) => form.changeSlug(event.target.value)}
                  />
                  <Button
                     type="submit"
                     variant="outline"
                     size="field"
                     disabled={!form.slug || form.checking || form.deploying}
                  >
                     중복확인
                  </Button>
               </div>
            </form>
            <div id={messageId}>
               {form.slugError ? (
                  <FieldMessage tone="error">{form.slugError}</FieldMessage>
               ) : form.available ? (
                  <FieldMessage tone="success" className="flex items-center gap-1">
                     <Check aria-hidden className="size-3.5" />
                     사용할 수 있는 주소예요
                  </FieldMessage>
               ) : (
                  <FieldMessage>{SLUG_HINT}</FieldMessage>
               )}
            </div>
            {form.available && (
               <p className="mt-3 rounded-xl bg-field-readonly px-4 py-3 text-sm break-all text-black/70">
                  {origin}
                  {getPublicSitePath(form.slug)}
               </p>
            )}

            <PublishUsage />

            <div className="mt-3 text-center">
               <button
                  type="button"
                  disabled={form.deploying}
                  onClick={onPreview}
                  className="cursor-pointer text-sm text-black/60 underline underline-offset-4 hover:text-black disabled:cursor-not-allowed disabled:text-black/30"
               >
                  미리보기로 한 번 더 확인하기
               </button>
            </div>

            <div className="mt-4">
               <DeployConsent
                  checked={form.agreed}
                  disabled={form.deploying}
                  onChange={form.setAgreed}
               />
            </div>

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
               className="mt-4 w-full gap-2"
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
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-brand-line pt-4 text-sm">
         <span className="text-black/60">현재 사용 현황</span>
         <span className="font-bold text-black">
            {status === 'loading' && '확인 중'}
            {status === 'error' && '불러오지 못했어요'}
            {status === 'ready' &&
               `${subscription.current.planName} · 배포 ${subscription.usage.publishedCount} / ${subscription.limits.publishLimit}개`}
         </span>
      </div>
   );
}

'use client';

import { useState } from 'react';
import { isHttpUrl } from '@/entities/block';
import type { SiteContent, SiteStatus } from '@/entities/site';
import type { DeployResult } from '@/features/site-deploy';
import { useToast } from '@/shared/ui/toastContext';
import { findDeployBlocker } from './findDeployBlocker';

type DeployStep =
   { name: 'form' | 'redeploy'; siteId: number } | { name: 'complete'; url: string } | null;

interface UseDeployFlowOptions {
   siteId: number | null; // 아직 저장한 적이 없으면 null
   siteStatus: SiteStatus;
   hasUnpublishedChanges: boolean; // 불러온 시점에 반영 안 된 저장 내용이 있는지
   savedSite: SiteContent; // 마지막으로 저장한 내용
   unsaved: boolean;
   getSiteContent: () => SiteContent;
}

// 상단 바의 [배포] / [수정사항 반영]을 눌렀을 때의 흐름: 저장 여부 확인 → 블록 점검 → 모달 → 완료.
// 서버는 저장된 내용을 공개하고 빈 항목을 검사하지 않으므로, 두 가지는 모달을 열기 전에 여기서 막는다.
export function useDeployFlow({
   siteId,
   siteStatus,
   hasUnpublishedChanges,
   savedSite,
   unsaved,
   getSiteContent,
}: UseDeployFlowOptions) {
   const toast = useToast();
   const [published, setPublished] = useState(siteStatus === 'PUBLISHED');
   const [step, setStep] = useState<DeployStep>(null);
   // 공개 사이트에 반영된 저장 내용. 저장 응답에는 반영 여부가 없어서, 이것과 저장 내용을 비교해 안다.
   const [reflectedSite, setReflectedSite] = useState(() =>
      hasUnpublishedChanges ? null : savedSite,
   );
   const unreflected = published && savedSite !== reflectedSite;

   const start = () => {
      if (published && !unreflected && !unsaved) {
         toast.show('반영할 수정사항이 없어요', { tone: 'info' });
         return;
      }
      const action = published ? '반영' : '배포';
      if (siteId === null || unsaved) {
         toast.show('저장되지 않은 변경 사항이 있어요', {
            tone: 'error',
            description: `저장한 뒤 ${action}해 주세요.`,
         });
         return;
      }
      const content = getSiteContent();
      // 줄에는 블록이 하나 이상 있으므로, 줄이 없으면 블록이 없는 것이다.
      if (content.rows.length === 0) {
         toast.show('아직 블록이 없어요', {
            tone: 'error',
            description: `블록을 추가한 뒤 ${action}해 주세요.`,
         });
         return;
      }
      if (findDeployBlocker(content)) {
         toast.show(`${action} 전에 블록을 확인해 주세요`, {
            tone: 'error',
            description: '필수 항목이 비어 있거나 기본 문구가 남은 블록이 있어요.',
         });
         return;
      }
      setStep({ name: published ? 'redeploy' : 'form', siteId });
   };

   const close = () => setStep(null);

   const complete = ({ url }: DeployResult) => {
      setPublished(true);
      setReflectedSite(savedSite);
      setStep({ name: 'complete', url });
   };

   const completeRedeploy = ({ url }: DeployResult) => {
      setReflectedSite(savedSite);
      setStep(null);
      toast.show('수정사항을 반영했어요', {
         tone: 'success',
         action: isHttpUrl(url)
            ? {
                 label: '사이트 보기',
                 onClick: () => window.open(url, '_blank', 'noopener,noreferrer'),
              }
            : undefined,
      });
   };

   return { published, unreflected, step, start, close, complete, completeRedeploy };
}

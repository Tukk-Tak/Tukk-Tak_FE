'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { isHttpUrl, type HeroSection } from '@/entities/block';
import { getSiteTitle, type SiteContent, type SiteStatus } from '@/entities/site';
import { getWritePostHref, stageWritePhoto } from '@/features/community-write';
import type { DeployResult } from '@/features/site-deploy';
import { useToast } from '@/shared/ui/toastContext';
import { findDeployBlocker } from './findDeployBlocker';

type DeployStep =
   { name: 'form' | 'redeploy'; siteId: number } | { name: 'complete'; url: string } | null;

// 사이트의 한 줄 소개로 쓸 문장. 히어로 제목을 쓰고, 없으면 기본 문장을 쓴다.
const DEFAULT_INTRO = '뚝딱으로 우리 가게 홈페이지를 만들었어요.';

function getIntro(site: SiteContent): string {
   const hero = site.rows
      .flatMap((row) => row.sections)
      .find((section): section is HeroSection => section.type === 'hero');
   return hero?.content.title.trim() || DEFAULT_INTRO;
}

interface UseDeployFlowOptions {
   siteId: number | null; // 아직 저장한 적이 없으면 null
   siteStatus: SiteStatus;
   hasUnpublishedChanges: boolean; // 불러온 시점에 반영 안 된 저장 내용이 있는지
   savedSite: SiteContent; // 마지막으로 저장한 내용
   unsaved: boolean;
   saving: boolean;
   getSiteContent: () => SiteContent;
   // 배포한 사이트의 첫 화면을 사진으로 만든다. 없거나 실패하면(null) 글쓰기에서 사진을 직접 고른다.
   captureSite?: (content: SiteContent) => Promise<File | null>;
}

// 상단 바의 [배포] / [수정사항 반영]을 눌렀을 때의 흐름: 저장 여부 확인 → 블록 점검 → 모달 → 완료.
// 서버는 저장된 내용을 공개하고 빈 항목을 검사하지 않으므로, 두 가지는 모달을 열기 전에 여기서 막는다.
export function useDeployFlow({
   siteId,
   siteStatus,
   hasUnpublishedChanges,
   savedSite,
   unsaved,
   saving,
   getSiteContent,
   captureSite,
}: UseDeployFlowOptions) {
   const toast = useToast();
   const router = useRouter();
   // 배포가 끝나면 사이트 사진을 미리 만들어 둔다. 모달에서 "커뮤니티에 소개하기"를 누를 때까지 걸리는 시간을 줄인다.
   const captureRef = useRef<Promise<File | null> | null>(null);
   // 진행 중인 "커뮤니티에 소개하기" 요청 번호. 없으면 null이다. 모달을 닫거나 화면을 떠나면 비워서, 늦게 끝난 요청이 이동하지 못하게 한다.
   const shareIdRef = useRef<number | null>(null);
   const lastShareId = useRef(0);
   const [sharing, setSharing] = useState(false);

   useEffect(
      () => () => {
         shareIdRef.current = null;
      },
      [],
   );
   const [published, setPublished] = useState(siteStatus === 'PUBLISHED');
   const [step, setStep] = useState<DeployStep>(null);
   // 공개 사이트에 반영된 저장 내용. 저장 응답에는 반영 여부가 없어서, 이것과 저장 내용을 비교해 안다.
   const [reflectedSite, setReflectedSite] = useState(() =>
      hasUnpublishedChanges ? null : savedSite,
   );
   const isUnreflected = (saved: SiteContent) => published && saved !== reflectedSite;
   const unreflected = isUnreflected(savedSite);

   const start = () => {
      const action = published ? '반영' : '배포';
      // 저장하는 중에 되돌리면 아직 이전 저장본과 같아 보인다. 그대로 두면 검사하지 않은 내용이 공개될 수 있다.
      if (saving) {
         toast.show('저장 중이에요', {
            tone: 'info',
            description: `저장이 끝난 뒤 ${action}해 주세요.`,
         });
         return;
      }
      if (published && !unreflected && !unsaved) {
         toast.show('반영할 수정사항이 없어요', { tone: 'info' });
         return;
      }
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

   const close = () => {
      shareIdRef.current = null;
      setSharing(false);
      setStep(null);
   };

   const complete = ({ url }: DeployResult) => {
      setPublished(true);
      setReflectedSite(savedSite);
      captureRef.current = captureSite ? captureSite(savedSite) : null;
      setStep({ name: 'complete', url });
   };

   // 커뮤니티 글쓰기로 이동한다. 사이트 이름·소개·주소는 주소(쿼리)로, 사진은 메모리로 넘긴다.
   // 사진을 만들지 못해도 글쓰기는 열린다. (그때는 사진을 직접 고른다)
   // 사진을 기다리는 동안 모달을 닫으면(close) 요청이 취소되어, 끝난 뒤에도 글쓰기로 이동하지 않는다.
   const share = () => {
      if (step?.name !== 'complete' || shareIdRef.current !== null) return;
      const { url } = step;
      const id = ++lastShareId.current;
      shareIdRef.current = id;
      setSharing(true);
      void (async () => {
         const photo = (await captureRef.current?.catch(() => null)) ?? null;
         if (shareIdRef.current !== id) return;
         stageWritePhoto(photo);
         router.push(
            getWritePostHref({
               siteName: getSiteTitle(savedSite),
               intro: getIntro(savedSite),
               url,
            }),
         );
      })();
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

   return {
      published,
      unreflected,
      isUnreflected,
      step,
      sharing,
      start,
      close,
      complete,
      completeRedeploy,
      share,
   };
}

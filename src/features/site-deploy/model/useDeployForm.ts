'use client';

import { useRef, useState } from 'react';
import { isUnauthorizedError, toApiError } from '@/shared/lib/apiClient';
import { useSingleFlight } from '@/shared/lib/useSingleFlight';
import { checkSlug } from '../api/checkSlug';
import { deploySite, type DeployResult } from '../api/deploySite';
import { isValidSlug, SLUG_HINT } from './slug';

// 주소를 바꿔야 풀리는 오류. 입력 칸 아래에 보여 주고 중복 확인을 다시 받게 한다.
const SLUG_ERROR_CODES = new Set([
   'DEPLOYMENT-INVALID-SLUG',
   'DEPLOYMENT-RESERVED-SLUG',
   'DEPLOYMENT-SLUG-CHANGE-NOT-ALLOWED',
   'DEPLOYMENT-SLUG-TAKEN',
]);

// 다른 화면에서 해결해야 하는 오류. 서버 문구와 함께 이동할 곳을 보여 준다.
const ERROR_LINKS: Record<string, { href: string; label: string }> = {
   'PLAN-BUSINESS-NOT-VERIFIED': { href: '/mypage/business', label: '사업자 인증하러 가기' },
   'PLAN-PUBLISH-NOT-ALLOWED': { href: '/pricing', label: '요금제 보러 가기' },
   'PLAN-PUBLISH-LIMIT-EXCEEDED': { href: '/pricing', label: '요금제 보러 가기' },
};

export interface SubmitError {
   message: string;
   link?: { href: string; label: string };
}

// 배포 요청의 실패를 모달에 보여 줄 문구와 이동할 곳으로 바꾼다.
export function toSubmitError(error: unknown): SubmitError {
   const { code, message } = toApiError(error);
   return { message, link: ERROR_LINKS[code] };
}

// 배포 모달의 입력·중복 확인·동의·배포 상태. 주소를 고치면 중복 확인과 동의를 처음부터 다시 받는다.
export function useDeployForm(siteId: number, onDeployed: (result: DeployResult) => void) {
   const [slug, setSlug] = useState('');
   const [available, setAvailable] = useState(false);
   const [agreed, setAgreed] = useState(false);
   const [slugError, setSlugError] = useState<string | null>(null);
   const [submitError, setSubmitError] = useState<SubmitError | null>(null);
   // 중복 확인 응답을 기다리는 사이에 주소를 고치면 그 응답은 버린다.
   const latestSlug = useRef('');
   const { run: runCheck, pending: checking } = useSingleFlight();
   const { run: runDeploy, pending: deploying } = useSingleFlight();

   const changeSlug = (value: string) => {
      const next = value.toLowerCase();
      latestSlug.current = next;
      setSlug(next);
      setAvailable(false);
      setAgreed(false);
      setSlugError(null);
      setSubmitError(null);
   };

   const check = () => {
      if (!isValidSlug(slug)) {
         setSlugError(SLUG_HINT);
         return;
      }
      void runCheck(async () => {
         // 이번 확인이 실패하면 이전 결과로 배포할 수 없어야 한다.
         setAvailable(false);
         setAgreed(false);
         setSlugError(null);
         try {
            const result = await checkSlug(slug, siteId);
            if (latestSlug.current !== slug) return;
            setAvailable(result);
            if (!result) setSlugError('이미 사용 중이거나 쓸 수 없는 주소예요.');
         } catch (error) {
            // 로그인 만료는 공통 안내가 따로 뜬다.
            if (latestSlug.current !== slug || isUnauthorizedError(error)) return;
            setSlugError(toApiError(error).message);
         }
      });
   };

   const canDeploy = available && agreed && !deploying;

   const deploy = () => {
      if (!canDeploy) return;
      void runDeploy(async () => {
         setSubmitError(null);
         try {
            onDeployed(await deploySite(siteId, slug));
         } catch (error) {
            if (isUnauthorizedError(error)) return;
            const { code, message } = toApiError(error);
            if (SLUG_ERROR_CODES.has(code)) {
               setAvailable(false);
               setSlugError(message);
            } else {
               setSubmitError(toSubmitError(error));
            }
         }
      });
   };

   return {
      slug,
      changeSlug,
      check,
      checking,
      available,
      slugError,
      agreed,
      setAgreed,
      canDeploy,
      deploy,
      deploying,
      submitError,
   };
}

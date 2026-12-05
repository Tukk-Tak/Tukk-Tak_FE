'use client';

import { useCallback, useEffect, useState } from 'react';
import { toApiError, type ApiError } from '@/shared/lib/apiClient';
import { getSite } from '../api/getSite';
import type { SiteDetail } from '../types';

type SiteDetailState =
   | { status: 'loading' }
   | { status: 'error'; error: ApiError }
   | { status: 'ready'; site: SiteDetail };

// 저장된 사이트를 불러온다. enabled가 true가 된 뒤(로그인 확인 후)에 한 번 부르고,
// 불러온 뒤에는 다시 부르지 않는다. 편집 중인 화면이 서버 내용으로 갈아끼워지면 안 되기 때문이다.
export function useSiteDetail(siteId: number, enabled: boolean) {
   const [state, setState] = useState<SiteDetailState>({ status: 'loading' });
   const [attempt, setAttempt] = useState(0);
   const loaded = state.status === 'ready';

   useEffect(() => {
      if (!enabled || loaded) return;
      const controller = new AbortController();
      getSite(siteId, controller.signal).then(
         (site) => {
            if (!controller.signal.aborted) setState({ status: 'ready', site });
         },
         (error: unknown) => {
            if (!controller.signal.aborted) setState({ status: 'error', error: toApiError(error) });
         },
      );
      return () => controller.abort();
   }, [siteId, enabled, loaded, attempt]);

   const retry = useCallback(() => {
      setState({ status: 'loading' });
      setAttempt((count) => count + 1);
   }, []);

   return { state, retry };
}

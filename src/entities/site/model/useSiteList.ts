'use client';

import { useCallback, useEffect, useState } from 'react';
import { toApiError, type ApiError } from '@/shared/lib/apiClient';
import { getSiteList } from '../api/getSiteList';
import type { SiteList } from '../types';

type SiteListState =
   | { status: 'loading' }
   | { status: 'error'; error: ApiError }
   | { status: 'ready'; list: SiteList };

// 삭제한 사이트를 서버 응답을 기다리지 않고 목록과 개수에서 뺀다.
function without(list: SiteList, siteId: number): SiteList {
   const removed = list.sites.find((site) => site.siteId === siteId);
   if (!removed) return list;
   const wasPublished = removed.siteStatus === 'PUBLISHED';
   return {
      ...list,
      savedCount: Math.max(0, list.savedCount - 1),
      publishedCount: Math.max(0, list.publishedCount - (wasPublished ? 1 : 0)),
      sites: list.sites.filter((site) => site.siteId !== siteId),
   };
}

// 내 사이트 목록을 불러온다.
// 삭제한 뒤(removeSite)에는 지금 목록을 보여 준 채로 다시 받아 서버 값에 맞춘다. 이때 실패하면 지금 목록을 그대로 둔다.
export function useSiteList() {
   const [state, setState] = useState<SiteListState>({ status: 'loading' });
   const [attempt, setAttempt] = useState(0);

   useEffect(() => {
      const controller = new AbortController();
      getSiteList(controller.signal).then(
         (list) => {
            if (!controller.signal.aborted) setState({ status: 'ready', list });
         },
         (error: unknown) => {
            if (controller.signal.aborted) return;
            setState((current) =>
               current.status === 'ready' ? current : { status: 'error', error: toApiError(error) },
            );
         },
      );
      return () => controller.abort();
   }, [attempt]);

   const retry = useCallback(() => {
      setState({ status: 'loading' });
      setAttempt((count) => count + 1);
   }, []);

   const removeSite = useCallback((siteId: number) => {
      setState((current) =>
         current.status === 'ready'
            ? { status: 'ready', list: without(current.list, siteId) }
            : current,
      );
      setAttempt((count) => count + 1);
   }, []);

   return { state, retry, removeSite };
}

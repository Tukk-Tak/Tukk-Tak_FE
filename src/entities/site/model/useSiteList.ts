'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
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
   // 진행 중인 목록 요청. 삭제한 즉시 중단하려고 둔다.
   const controllerRef = useRef<AbortController | null>(null);

   useEffect(() => {
      const controller = new AbortController();
      controllerRef.current = controller;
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
      // 삭제 전에 보낸 요청의 응답에는 지운 사이트가 들어 있다. effect 정리는 화면을 다시 그린 뒤에야 실행되므로,
      // 그사이에 도착한 응답이 목록을 덮어쓰지 않게 여기서 바로 중단한다.
      controllerRef.current?.abort();
      setState((current) =>
         current.status === 'ready'
            ? { status: 'ready', list: without(current.list, siteId) }
            : current,
      );
      setAttempt((count) => count + 1);
   }, []);

   return { state, retry, removeSite };
}

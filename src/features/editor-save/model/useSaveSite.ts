'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { getLocalImageUrls, saveSite, toSavePayload, type SiteContent } from '@/entities/site';
import { isUnauthorizedError, toApiError } from '@/shared/lib/apiClient';
import { useToast } from '@/shared/ui/toastContext';
import { getSaveStatus, type LastSaved } from './getSaveStatus';
import { uploadImages } from './uploadImages';

// 저장하지 않은 수정이 생긴 뒤 이 시간이 지나면 자동으로 저장한다.
const AUTOSAVE_DELAY_MS = 10_000;

interface UseSaveSiteOptions {
   site: SiteContent; // 편집 중인 내용
   savedSite: SiteContent; // 마지막으로 저장한 내용
   // 기다린 뒤에도 최신 내용을 읽을 수 있게, 저장소에서 지금 값을 바로 읽는 함수
   getSnapshot: () => { site: SiteContent; savedSite: SiteContent };
   markSaved: (site: SiteContent) => void;
   initialSiteId: number | null; // 아직 저장한 적이 없으면 null
   aiDraftId?: number; // 저장하지 않았던 AI 초안으로 시작했을 때
   canAutosave: boolean; // 로그인한 상태인지
   onCreated: (siteId: number) => void; // 최초 저장으로 사이트가 만들어졌을 때
}

// 사이트 저장: 사진 업로드 → 저장. 한 번에 하나씩만 저장하고, 실패해도 편집 중인 내용은 그대로 둔다.
// 자동 저장은 한 번이라도 직접 저장한 사이트에서만 동작한다.
export function useSaveSite({
   site,
   savedSite,
   getSnapshot,
   markSaved,
   initialSiteId,
   aiDraftId,
   canAutosave,
   onCreated,
}: UseSaveSiteOptions) {
   const toast = useToast();
   const [siteId, setSiteId] = useState(initialSiteId);
   const [saving, setSaving] = useState(false);
   const [lastSaved, setLastSaved] = useState<LastSaved | null>(null);
   // 저장에 실패한 내용. 그 뒤에 고치면 더는 이 내용이 아니므로 실패 표시가 사라지고 자동 저장도 다시 시도한다.
   const [failedSite, setFailedSite] = useState<SiteContent | null>(null);

   const siteIdRef = useRef(initialSiteId); // 응답을 받자마자 바뀌어야 사이트가 두 번 만들어지지 않는다.
   const inFlight = useRef<Promise<boolean> | null>(null);
   const uploaded = useRef(new Map<string, string>()); // 임시 주소 → 서버 주소
   const failing = useRef(false); // 자동 저장 실패 안내를 반복해서 띄우지 않는다.
   const mounted = useRef(true);

   useEffect(() => {
      mounted.current = true;
      return () => {
         mounted.current = false;
      };
   }, []);

   const run = useCallback(
      async (target: SiteContent, auto: boolean): Promise<boolean> => {
         setSaving(true);
         setFailedSite(null);
         try {
            await uploadImages(getLocalImageUrls(target.rows), uploaded.current);
            const currentId = siteIdRef.current;
            const result = await saveSite(
               toSavePayload(target, {
                  siteId: currentId,
                  aiDraftId: currentId === null ? aiDraftId : undefined,
                  uploadedUrls: uploaded.current,
               }),
            );
            siteIdRef.current = result.siteId;
            failing.current = false;
            setSiteId(result.siteId);
            setLastSaved({ at: result.lastSavedAt, auto });
            markSaved(target);
            // 저장을 기다리는 사이에 에디터를 나갔다면 주소를 바꾸지 않는다.
            if (currentId === null && mounted.current) onCreated(result.siteId);
            return true;
         } catch (error) {
            setFailedSite(target);
            // 로그인 만료는 공통 안내가 따로 뜬다.
            if (!isUnauthorizedError(error) && !(auto && failing.current)) {
               toast.show(toApiError(error).message, { tone: 'error' });
            }
            failing.current = true;
            return false;
         } finally {
            setSaving(false);
         }
      },
      [aiDraftId, markSaved, onCreated, toast],
   );

   // 저장에 성공하면 true. 이미 저장 중이면 끝나기를 기다린 뒤에 그때의 최신 내용을 저장한다.
   const save = useCallback(
      async ({ auto = false }: { auto?: boolean } = {}): Promise<boolean> => {
         while (inFlight.current) await inFlight.current;

         const snapshot = getSnapshot();
         if (auto && snapshot.site === snapshot.savedSite) return true;

         const task = run(snapshot.site, auto);
         inFlight.current = task;
         try {
            return await task;
         } finally {
            inFlight.current = null;
         }
      },
      [getSnapshot, run],
   );

   const dirty = site !== savedSite;
   // 한 번도 저장하지 않았거나, 저장한 뒤에 고쳤다. 나갈 때 확인하는 기준이기도 하다.
   const unsaved = siteId === null || dirty;
   const failed = failedSite === site;
   // 값이 true로 바뀐 때부터 시간을 잰다. 계속 고쳐도 시간이 다시 시작되지 않는다.
   const needsAutosave = canAutosave && siteId !== null && dirty && !saving && !failed;

   useEffect(() => {
      if (!needsAutosave) return;
      const timer = setTimeout(() => void save({ auto: true }), AUTOSAVE_DELAY_MS);
      return () => clearTimeout(timer);
   }, [needsAutosave, save]);

   // 새로고침이나 탭 닫기로 저장하지 않은 내용이 사라지지 않게 브라우저의 확인 창을 띄운다.
   useEffect(() => {
      if (!unsaved) return;
      const warn = (event: BeforeUnloadEvent) => {
         event.preventDefault();
         event.returnValue = '';
      };
      window.addEventListener('beforeunload', warn);
      return () => window.removeEventListener('beforeunload', warn);
   }, [unsaved]);

   return {
      siteId,
      saving,
      unsaved,
      save,
      status: getSaveStatus({
         saving,
         failed,
         unsaved,
         lastSaved,
      }),
   };
}

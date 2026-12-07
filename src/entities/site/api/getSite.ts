import { apiFetch } from '@/shared/lib/apiClient';
import { normalizeSiteContent, type SiteContentRaw } from '../model/normalizeSiteContent';
import type { SiteDetail, SiteStatus } from '../types';

interface SiteDetailRaw extends SiteContentRaw {
   siteId: number;
   siteStatus?: SiteStatus;
   lastSavedAt?: string;
   hasUnpublishedChanges?: boolean;
}

// 사이트 상세 조회 GET /site/{siteId}. 로그인 토큰이 필요해서 브라우저에서만 부른다.
export async function getSite(siteId: number, signal?: AbortSignal): Promise<SiteDetail> {
   const data = await apiFetch<SiteDetailRaw>(`/site/${siteId}`, { signal, cache: 'no-store' });
   return {
      siteId,
      siteStatus: data.siteStatus ?? 'DRAFT',
      lastSavedAt: data.lastSavedAt ?? '',
      // 값이 없으면 반영할 것이 있다고 본다. (없다고 보면 반영할 방법이 막힌다. 다시 반영해도 해가 없다.)
      hasUnpublishedChanges: data.hasUnpublishedChanges ?? true,
      content: normalizeSiteContent(data),
   };
}

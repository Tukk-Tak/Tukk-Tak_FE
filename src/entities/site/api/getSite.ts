import { apiFetch } from '@/shared/lib/apiClient';
import { normalizeSiteContent, type SiteContentRaw } from '../model/normalizeSiteContent';
import type { SiteDetail, SiteStatus } from '../types';

interface SiteDetailRaw extends SiteContentRaw {
   siteId: number;
   siteStatus?: SiteStatus;
   lastSavedAt?: string;
}

// 사이트 상세 조회 GET /site/{siteId}. 로그인 토큰이 필요해서 브라우저에서만 부른다.
export async function getSite(siteId: number, signal?: AbortSignal): Promise<SiteDetail> {
   const data = await apiFetch<SiteDetailRaw>(`/site/${siteId}`, { signal, cache: 'no-store' });
   return {
      siteId,
      siteStatus: data.siteStatus ?? 'DRAFT',
      lastSavedAt: data.lastSavedAt ?? '',
      content: normalizeSiteContent(data),
   };
}

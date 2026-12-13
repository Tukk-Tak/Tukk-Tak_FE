import { apiFetch } from '@/shared/lib/apiClient';
import { normalizeSiteContent, type SiteContentRaw } from '../model/normalizeSiteContent';
import type { AiDraftSummary, SiteContent, SiteList, SiteStatus, SiteSummary } from '../types';

interface SiteSummaryRaw extends SiteContentRaw {
   siteId: number;
   title?: string;
   siteStatus?: SiteStatus;
   lastSavedAt?: string;
   url?: string | null;
   slug?: string | null;
   remainingDays?: number | null;
}

interface AiDraftRaw {
   draftId: number;
   createdAt: string;
   remainingDays?: number | null;
}

interface SiteListRaw {
   savedCount?: number;
   savedLimit?: number;
   publishedCount?: number;
   publishedLimit?: number;
   sites?: SiteSummaryRaw[];
   aiDrafts?: AiDraftRaw[]; // 초안이 없으면 키 자체가 없을 수 있다.
}

// 숫자가 아니면(없거나 null) 삭제 예정이 없는 것으로 본다.
function toRemainingDays(value: unknown): number | null {
   return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function toDraftSummary(draft: AiDraftRaw): AiDraftSummary {
   return {
      draftId: draft.draftId,
      createdAt: draft.createdAt,
      remainingDays: toRemainingDays(draft.remainingDays),
   };
}

// 한 사이트의 내용이 이상해도 목록 전체가 실패하지 않게, 변환할 수 없으면 그 사이트의 내용만 비운다.
function toContent(site: SiteSummaryRaw): SiteContent | null {
   if (!Array.isArray(site.rows)) return null;
   try {
      return normalizeSiteContent(site);
   } catch {
      return null;
   }
}

function toSummary(site: SiteSummaryRaw): SiteSummary {
   return {
      siteId: site.siteId,
      title: site.title ?? '',
      siteStatus: site.siteStatus ?? 'DRAFT',
      lastSavedAt: site.lastSavedAt ?? '',
      url: site.url ?? null,
      slug: site.slug ?? null,
      remainingDays: toRemainingDays(site.remainingDays),
      content: toContent(site),
   };
}

// 내 사이트 목록 조회 GET /site/list
export async function getSiteList(signal?: AbortSignal): Promise<SiteList> {
   const data = await apiFetch<SiteListRaw | null>('/site/list', { signal, cache: 'no-store' });
   return {
      savedCount: data?.savedCount ?? 0,
      savedLimit: data?.savedLimit ?? 0,
      publishedCount: data?.publishedCount ?? 0,
      publishedLimit: data?.publishedLimit ?? 0,
      sites: (data?.sites ?? []).map(toSummary),
      aiDrafts: (data?.aiDrafts ?? []).map(toDraftSummary),
   };
}

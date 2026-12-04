import { ApiError, apiFetch } from '@/shared/lib/apiClient';
import type { SaveSitePayload } from '../model/toSavePayload';

export interface SaveSiteResult {
   siteId: number;
   lastSavedAt: string; // '2026-11-26T20:57:56' (한국 시간으로 본다)
}

// 사이트 저장 PUT /site/save. 최초 저장과 수정이 같은 요청이고, 화면 전체 내용을 보낸다.
export async function saveSite(payload: SaveSitePayload): Promise<SaveSiteResult> {
   const data = await apiFetch<Partial<SaveSiteResult>>('/site/save', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
   });
   // siteId를 모르면 다음 저장이 새 사이트를 또 만들게 되므로 실패로 본다.
   if (typeof data?.siteId !== 'number') {
      throw new ApiError('UNKNOWN', '요청 처리 중 오류가 발생했어요');
   }
   return { siteId: data.siteId, lastSavedAt: data.lastSavedAt ?? '' };
}

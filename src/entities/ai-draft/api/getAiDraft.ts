import { normalizeSiteContent, type SiteContentRaw } from '@/entities/site';
import { apiFetch } from '@/shared/lib/apiClient';
import type { AiDraftResult } from '../types';

interface AiDraftRaw extends SiteContentRaw {
   draftId: number;
   status?: string;
   failReason?: string | null;
}

const DEFAULT_FAIL_REASON = 'AI 초안 생성에 실패했어요.';

// AI 초안 결과 조회 GET /site/ai/{draftId}. 다른 사람의 초안(403), 없거나 만료되었거나 이미 사이트로 저장한 초안(404)은 오류로 던진다.
export async function getAiDraft(draftId: number, signal?: AbortSignal): Promise<AiDraftResult> {
   const data = await apiFetch<AiDraftRaw>(`/site/ai/${draftId}`, { signal, cache: 'no-store' });

   if (data.status === 'FAILED') {
      return { draftId, status: 'FAILED', failReason: data.failReason || DEFAULT_FAIL_REASON };
   }
   // 내용이 없는 완성 응답은 그릴 수 없으므로, 모르는 상태와 함께 "아직 만드는 중"으로 본다. (계속 확인하다 서버가 실패로 바꾸면 알게 된다.)
   if (data.status === 'COMPLETED' && Array.isArray(data.rows)) {
      return { draftId, status: 'COMPLETED', content: normalizeSiteContent(data) };
   }
   return { draftId, status: 'PENDING' };
}

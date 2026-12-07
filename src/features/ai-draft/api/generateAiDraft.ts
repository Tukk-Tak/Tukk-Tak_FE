import { ApiError, apiFetch } from '@/shared/lib/apiClient';
import type { GenerateAiDraftRequest } from '../model/toGenerateRequest';

// AI 초안 생성 요청 POST /site/ai/generate. 서버가 바로 접수(202)하고 초안은 뒤에서 만들어지므로, 초안 id만 돌려받는다.
// 실패: 이미 만드는 중(409), 플랜의 횟수 초과(403), 입력 오류(400). 서버 문구를 그대로 쓴다.
export async function generateAiDraft(request: GenerateAiDraftRequest): Promise<number> {
   const data = await apiFetch<{ draftId?: number }>('/site/ai/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
   });
   // 초안 id를 모르면 결과 화면으로 보낼 수 없다.
   if (typeof data?.draftId !== 'number') {
      throw new ApiError('UNKNOWN', '요청 처리 중 오류가 발생했어요');
   }
   return data.draftId;
}

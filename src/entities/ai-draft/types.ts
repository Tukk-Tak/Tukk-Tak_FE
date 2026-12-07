import type { SiteContent } from '@/entities/site';

// AI 초안 한 건의 결과. 만드는 중(PENDING)에는 내용이 없고, 완성(COMPLETED)이면 사이트 내용이, 실패(FAILED)이면 사유가 온다.
export type AiDraftResult =
   | { draftId: number; status: 'PENDING' }
   | { draftId: number; status: 'COMPLETED'; content: SiteContent }
   | { draftId: number; status: 'FAILED'; failReason: string };

// ⚠️ 이 파일에는 상태 관리나 API 호출 로직을 직접 작성하지 않습니다. 조립만 합니다.
import { notFound } from 'next/navigation';
import { AiDraftScreen } from './AiDraftScreen';

interface AiDraftPageProps {
   params: Promise<{ draftId: string }>;
}

// AI 초안 확인 화면 (/editor/ai/{draftId}). 만드는 중, 완성, 실패를 모두 이 주소에서 보여 준다.
export default async function AiDraftPage({ params }: AiDraftPageProps) {
   const { draftId } = await params;
   if (!/^\d+$/.test(draftId)) notFound();
   return <AiDraftScreen key={draftId} draftId={Number(draftId)} />;
}

import { Sparkles } from 'lucide-react';
import type { AiDraftSummary } from '@/entities/site';
import { getAiDraftPath } from '@/shared/config/routes';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { StatusBadge } from '@/shared/ui/StatusBadge';
import { formatRemainingDays } from '../model/formatRemainingDays';
import { formatSiteDate } from '../model/formatSiteDate';
import { CardShell } from './CardShell';

// 목록에는 초안의 내용이 오지 않아서 그림으로 대신한다. (불러오기에 실패한 썸네일과 구별되게 "AI 초안"을 적는다.)
const DRAFT_THUMBNAIL = (
   <div aria-hidden className="flex size-full flex-col gap-2 p-3">
      <div className="flex items-center justify-between">
         <span className="size-4 rounded-full bg-brand-orange/30" />
         <span className="h-1.5 w-14 rounded-full bg-black/5" />
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center gap-1.5 rounded bg-brand-orange-light text-brand-orange">
         <Sparkles className="size-4" />
         <span className="text-xs font-bold">AI 초안</span>
      </div>
      <div className="grid h-4 shrink-0 grid-cols-3 gap-2">
         <span className="rounded bg-black/5" />
         <span className="rounded bg-black/5" />
         <span className="rounded bg-black/5" />
      </div>
   </div>
);

// 만들어졌지만 아직 저장하지 않은 AI 초안의 카드
export function AiDraftCard({ draft }: { draft: AiDraftSummary }) {
   const date = formatSiteDate(draft.createdAt);

   return (
      <CardShell
         thumbnail={DRAFT_THUMBNAIL}
         title="AI가 만든 새 사이트"
         badge={<StatusBadge tone="orange">AI 초안 확인 필요</StatusBadge>}
         dateText={date && `${date} 생성`}
         note={['완성된 초안을 확인해주세요', formatRemainingDays(draft.remainingDays)]
            .filter(Boolean)
            .join(' · ')}
         actions={<ButtonLink href={getAiDraftPath(draft.draftId)}>초안 확인하기</ButtonLink>}
      />
   );
}

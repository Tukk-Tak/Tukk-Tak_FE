import { Sparkles } from 'lucide-react';
import { Button } from '@/shared/ui/Button';

interface DraftReadyBarProps {
   // 이번 달 남은 AI 횟수. 서버에서 받을 수 없어서 아직 모르면 null이고, 그때는 횟수를 보여 주지 않는다.
   remainingAi: number | null;
   onApply: () => void;
   onRegenerate: () => void;
   onDiscard: () => void;
}

// AI 초안이 완성됐을 때 에디터 위에 붙는 바. 적용하면 바로 편집할 수 있고, 마음에 안 들면 다시 만들거나 적용하지 않는다.
export function DraftReadyBar({
   remainingAi,
   onApply,
   onRegenerate,
   onDiscard,
}: DraftReadyBarProps) {
   return (
      <div className="flex shrink-0 items-center gap-4 border-b border-brand-line bg-brand-orange-light px-6 py-3">
         <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-brand-orange">
            <Sparkles aria-hidden className="size-5" />
         </span>
         <div className="min-w-0 flex-1">
            <h2 className="text-sm font-bold text-black">AI 초안이 완성됐어요</h2>
            <p className="mt-0.5 text-xs text-black/60">
               이 초안을 적용할까요? 적용하면 바로 수정할 수 있어요.
            </p>
         </div>
         <div className="flex shrink-0 items-center gap-3">
            <Button className="h-10 px-5" onClick={onApply}>
               초안 적용하기
            </Button>
            <Button variant="outline" className="h-10 px-5" onClick={onRegenerate}>
               다시 만들기{remainingAi !== null && ` · 남은 AI ${remainingAi}회`}
            </Button>
            <button
               type="button"
               onClick={onDiscard}
               className="cursor-pointer text-xs font-bold text-black/60 hover:text-black"
            >
               적용하지 않기
            </button>
         </div>
      </div>
   );
}

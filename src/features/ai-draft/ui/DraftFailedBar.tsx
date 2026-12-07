import { TriangleAlert } from 'lucide-react';
import { Button } from '@/shared/ui/Button';

interface DraftFailedBarProps {
   // 서버가 준 실패 사유. 글자 그대로 보여 준다.
   reason: string;
   onRegenerate: () => void;
   onStartBlank: () => void;
}

// AI 초안 만들기에 실패했을 때 에디터 위에 붙는 바. 실패하면 AI 횟수가 차감되지 않으므로 바로 다시 만들 수 있다.
export function DraftFailedBar({ reason, onRegenerate, onStartBlank }: DraftFailedBarProps) {
   return (
      <div
         role="alert"
         className="flex shrink-0 items-center gap-4 border-b border-brand-line bg-state-error/10 px-6 py-4"
      >
         <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-state-error">
            <TriangleAlert aria-hidden className="size-5" />
         </span>
         <div className="min-w-0 flex-1">
            <h2 className="text-sm font-bold text-black">{reason}</h2>
            <p className="mt-0.5 text-xs text-black/60">
               AI 사용 횟수는 차감되지 않았어요. 다시 만들거나 직접 편집을 시작할 수 있어요.
            </p>
         </div>
         <div className="flex shrink-0 items-center gap-3">
            <Button className="h-10 px-5" onClick={onRegenerate}>
               다시 만들기
            </Button>
            <Button variant="outline" className="h-10 px-5" onClick={onStartBlank}>
               빈 템플릿으로 시작
            </Button>
         </div>
      </div>
   );
}

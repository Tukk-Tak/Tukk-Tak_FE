import { Redo2, Undo2 } from 'lucide-react';
import Link from 'next/link';
import { BrandLogo } from '@/shared/ui/BrandLogo';
import { Button } from '@/shared/ui/Button';
import { ModeToggle } from './ModeToggle';

// 로고를 누르면 가는 곳. 서비스 헤더의 로고와 같다.
const HOME_PATH = '/';

const DISABLED_ICON_CLASS =
   'flex size-9 cursor-not-allowed items-center justify-center rounded-lg text-black/30';

// AI 초안을 확인하는 동안(만드는 중, 완성, 실패)의 에디터 상단 바. 아직 편집할 수 없어서 모든 편집 기능이 꺼져 있다.
// 저장한 내용이 없으니 나갈 때 확인도 필요 없다. (초안은 서버에 남아 있어서 나중에 다시 열 수 있다.)
export function LockedEditorHeader({ notice }: { notice?: string }) {
   return (
      <header className="z-10 flex h-16 shrink-0 items-center justify-between border-b border-brand-line bg-white px-6">
         <div className="flex items-center gap-4">
            <Link
               href={HOME_PATH}
               aria-label="뚝딱 메인으로 가기"
               className="flex cursor-pointer items-center"
            >
               <BrandLogo />
            </Link>
            <span aria-hidden className="h-8 w-px bg-brand-line" />
            <div className="flex items-center gap-1">
               <span aria-hidden className={DISABLED_ICON_CLASS}>
                  <Undo2 className="size-4" />
               </span>
               <span aria-hidden className={DISABLED_ICON_CLASS}>
                  <Redo2 className="size-4" />
               </span>
            </div>
            <ModeToggle mode="edit" onModeChange={() => {}} disabled />
         </div>

         <div className="flex items-center gap-3">
            {notice && <span className="text-xs text-black/50">{notice}</span>}
            <Button variant="outline" className="h-10 px-5" disabled>
               저장
            </Button>
            <Button className="h-10 px-6" disabled>
               배포
            </Button>
         </div>
      </header>
   );
}

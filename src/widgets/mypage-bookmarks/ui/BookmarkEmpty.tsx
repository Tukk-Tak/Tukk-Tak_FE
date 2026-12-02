import { Bookmark } from 'lucide-react';
import { ButtonLink } from '@/shared/ui/ButtonLink';

// 북마크한 글이 하나도 없을 때의 안내. 커뮤니티로 이어 가서 글을 찾아볼 수 있게 한다.
export function BookmarkEmpty() {
   return (
      <div className="flex flex-col items-center px-4 py-16 text-center md:py-24">
         <div
            aria-hidden
            className="flex size-16 items-center justify-center rounded-full bg-field-readonly text-black/40"
         >
            <Bookmark className="size-6" />
         </div>
         <h2 className="mt-6 text-base font-bold text-black">아직 북마크한 글이 없어요</h2>
         <p className="mt-2 text-sm text-black/40">
            마음에 드는 글을 북마크하면 여기에 모아 볼 수 있어요.
         </p>
         <ButtonLink href="/community" variant="outline" size="field" className="mt-6">
            커뮤니티 둘러보기
         </ButtonLink>
      </div>
   );
}

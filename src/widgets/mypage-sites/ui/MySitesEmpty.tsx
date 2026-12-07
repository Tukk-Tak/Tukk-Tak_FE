import { LayoutTemplate } from 'lucide-react';
import { CREATE_PATH } from '@/shared/config/routes';
import { ButtonLink } from '@/shared/ui/ButtonLink';

// 사이트가 하나도 없을 때의 안내
export function MySitesEmpty() {
   return (
      <div className="flex flex-col items-center px-4 py-16 text-center md:py-24">
         <div
            aria-hidden
            className="flex size-16 items-center justify-center rounded-full bg-field-readonly text-black/40"
         >
            <LayoutTemplate className="size-6" />
         </div>
         <h2 className="mt-6 text-base font-bold text-black">아직 만든 사이트가 없어요</h2>
         <p className="mt-2 text-sm text-black/40">첫 사이트를 만들면 여기에서 관리할 수 있어요.</p>
         <ButtonLink href={CREATE_PATH} variant="outline" size="field" className="mt-6">
            사이트 만들기
         </ButtonLink>
      </div>
   );
}

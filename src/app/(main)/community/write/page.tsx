// ⚠️ 이 파일에는 상태 관리나 API 호출 로직을 직접 작성하지 않습니다. 조립만 합니다.
import type { Metadata } from 'next';
import { parseWriteDefaults, WritePostForm } from '@/features/community-write';
import { ScrollArea } from '@/shared/ui/ScrollArea';

export const metadata: Metadata = {
   title: '글쓰기 | 뚝딱',
};

interface WritePostPageProps {
   searchParams: Promise<Record<string, string | string[] | undefined>>;
}

// 배포 완료 모달에서 넘어오면 사이트 이름·소개·주소(쿼리)로 제목과 본문을 미리 채운다.
export default async function WritePostPage({ searchParams }: WritePostPageProps) {
   const defaults = parseWriteDefaults(await searchParams);

   return (
      // 헤더를 뺀 남은 높이를 모두 쓰고(h-full), 이 main만 스크롤한다. (다른 페이지와 같은 구조)
      <main className="relative h-full bg-brand-cream">
         <ScrollArea className="h-full">
            <div className="mx-auto w-full max-w-230 px-[4%] py-10 md:py-12">
               <WritePostForm defaults={defaults} />
            </div>
         </ScrollArea>
      </main>
   );
}

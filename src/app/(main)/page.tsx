// ⚠️ 이 파일에는 상태 관리나 API 호출 로직을 직접 작성하지 않습니다. 조립만 합니다.
import { HomeFeatures } from '@/widgets/home-features';
import { HomeGuide } from '@/widgets/home-guide';
import { HomeHero } from '@/widgets/home-hero';
import { ScrollArea } from '@/shared/ui/ScrollArea';

export default function Home() {
   return (
      // 헤더를 뺀 남은 높이를 모두 쓴다(h-full). 페이지 전체가 아니라 이 main만 스크롤되고(내용이 길 때), relative는 absolute 요소가 밖으로 새지 않게 한다.
      <main className="bg-brand-cream relative h-full">
         <ScrollArea className="h-full">
            {/* 첫 화면: 헤더를 뺀 화면 높이를 채워 특징 영역이 화면 아래쪽에 붙게 한다. 이용 방법 안내는 그 아래로 이어진다. */}
            <div className="flex min-h-[calc(100dvh-var(--header-height))] flex-col">
               <HomeHero />
               <HomeFeatures />
            </div>
            <HomeGuide />
         </ScrollArea>
      </main>
   );
}

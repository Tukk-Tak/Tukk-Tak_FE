import { ScrollArea } from '@/shared/ui/ScrollArea';
import { AdminNav } from './AdminNav';

// 관리자 화면의 메뉴. 큰 화면(md 이상)에서는 고정된 세로 사이드바이고(메뉴가 길어지면 이 안에서만 스크롤된다),
// 작은 화면에서는 메뉴를 가로로 넘겨 보는 탭으로 바꿔, 내용이 들어갈 높이를 아낀다. (마이페이지와 같은 방식)
export function AdminSidebar() {
   return (
      <>
         <aside className="bg-brand-cream border-brand-line hidden w-72 shrink-0 border-r md:block">
            <ScrollArea className="h-full" contentClassName="px-6 py-8">
               <AdminNav variant="list" />
            </ScrollArea>
         </aside>

         <div className="bg-brand-cream border-brand-line border-b md:hidden">
            <ScrollArea orientation="horizontal" label="관리자 메뉴 목록">
               <AdminNav variant="tabs" />
            </ScrollArea>
         </div>
      </>
   );
}

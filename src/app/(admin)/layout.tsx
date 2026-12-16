// ⚠️ 이 파일에는 상태 관리나 API 호출 로직을 직접 작성하지 않습니다. 조립만 합니다.
import { AdminSidebar } from '@/widgets/admin-sidebar';
import { AdminHeader } from '@/widgets/header';
import { ScrollArea } from '@/shared/ui/ScrollArea';
import { AdminGate } from './AdminGate';

// 관리자 페이지(/admin/...) 모든 화면이 함께 쓰는 틀. 서비스 헤더 대신 관리자 헤더를 쓰고, 왼쪽에 사이드바가 붙는다.
// 화면 높이를 헤더와 나머지가 나눠 갖는다. md 이상: 사이드바는 고정이고 오른쪽 본문만 스크롤 / 미만: 위에 메뉴 탭, 아래에 본문이 이어진다.
// 관리자만 들어올 수 있다. (AdminGate: 비로그인은 로그인 화면, 일반 회원은 404, 로그인이 풀리면 메인으로 간다.)
export default function AdminRouteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
   return (
      <AdminGate>
         <div className="flex h-dvh flex-col">
            <AdminHeader />
            <div className="flex min-h-0 flex-1 flex-col md:flex-row">
               <AdminSidebar />
               {/* 안쪽 div: 스크롤 영역 자신의 아래 여백은 끝까지 스크롤했을 때 사라지므로, 여백은 안쪽에 둔다. */}
               <main className="min-h-0 min-w-0 flex-1 bg-white">
                  <ScrollArea className="h-full">
                     <div className="w-full max-w-6xl px-[4%] py-8 md:px-14 md:py-12">
                        {children}
                     </div>
                  </ScrollArea>
               </main>
            </div>
         </div>
      </AdminGate>
   );
}

import { MemberList } from '@/widgets/admin-member-list';

interface AdminMembersPageProps {
   searchParams: Promise<{ mock?: string }>;
}

export default async function AdminMembersPage({ searchParams }: AdminMembersPageProps) {
   const { mock } = await searchParams; // mock 전용. 실제 API 연동 때 없앤다.

   return (
      <div>
         <h1 className="text-2xl font-bold text-black md:text-3xl">회원 관리</h1>
         <p className="mt-2 text-sm text-[#A6A09B]">가입한 회원의 정보와 결제 상태를 확인해요</p>
         <div className="mt-5">
            <MemberList mock={mock} />
         </div>
      </div>
   );
}

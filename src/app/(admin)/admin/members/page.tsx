import { MemberList } from '@/widgets/admin-member-list';

export default function AdminMembersPage() {
   return (
      <div>
         <h1 className="text-2xl font-bold text-black md:text-3xl">회원 관리</h1>
         <p className="mt-2 text-sm text-[#A6A09B]">가입한 회원의 정보와 결제 상태를 확인해요</p>
         <div className="mt-5">
            <MemberList />
         </div>
      </div>
   );
}

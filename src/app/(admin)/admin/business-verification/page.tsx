import { BusinessList } from '@/widgets/admin-business-list';

export default function AdminBusinessPage() {
   return (
      <div>
         <h1 className="text-2xl font-bold text-black md:text-3xl">사업자 인증 내역</h1>
         <p className="mt-2 text-sm text-[#A6A09B]">국세청 확인 결과가 최신순으로 쌓여요</p>
         <div className="mt-5">
            <BusinessList />
         </div>
      </div>
   );
}

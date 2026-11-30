'use client';

import { useMyProfile } from '@/entities/user/model/useMyProfile';
import { useSession } from '@/entities/user/model/useSession';
import { ProfileEditForm } from '@/features/profile-edit';
import { Button } from '@/shared/ui/Button';

const SKELETON_CARD_CLASS = 'space-y-5 rounded-2xl border border-brand-line bg-white p-6 sm:p-8';

// 회원 정보를 불러오는 동안 보이는 자리 표시. 수정 폼의 카드 두 개 모양을 따라 그린다.
function ProfileEditSkeleton() {
   return (
      <div role="status" className="mt-8">
         <span className="sr-only">회원 정보를 불러오는 중이에요</span>
         <div aria-hidden className="animate-pulse space-y-6">
            <div className={SKELETON_CARD_CLASS}>
               <div className="h-3 w-16 rounded bg-field-readonly" />
               <div className="grid gap-5 sm:grid-cols-2">
                  <div className="h-10 rounded-xl bg-field-readonly" />
                  <div className="h-10 rounded-xl bg-field-readonly" />
               </div>
               <div className="h-10 rounded-xl bg-field-readonly" />
               <div className="grid gap-5 sm:grid-cols-2">
                  <div className="h-10 rounded-xl bg-field-readonly" />
                  <div className="h-10 rounded-xl bg-field-readonly" />
               </div>
               <div className="h-10 rounded-xl bg-field-readonly" />
            </div>
            <div className={SKELETON_CARD_CLASS}>
               <div className="h-4 w-1/3 rounded bg-field-readonly" />
               <div className="h-4 w-1/4 rounded bg-field-readonly" />
            </div>
         </div>
      </div>
   );
}

function ProfileEditContent() {
   const { status, profile, message, retry } = useMyProfile();

   if (status === 'loading') return <ProfileEditSkeleton />;

   if (status === 'error') {
      return (
         <div role="alert" className="flex flex-col items-center px-4 py-20 text-center">
            <p className="text-sm text-black/60">{message}</p>
            <Button variant="outline" size="field" onClick={retry} className="mt-5">
               다시 시도
            </Button>
         </div>
      );
   }

   return <ProfileEditForm profile={profile} />;
}

// 마이페이지 회원 정보 수정 화면의 본문. 로그인 여부는 마이페이지 공용 틀(MypageLayout)이 지키므로 여기서는 사용자가 있을 때만 그린다.
// 계정별 key를 주어, 다른 탭에서 다른 계정으로 로그인하면 이전 계정의 정보와 입력이 남지 않고 새로 시작한다.
// (닉네임을 저장해서 세션의 닉네임이 바뀔 때도 새로 시작하지만, 그때는 곧바로 조회 화면으로 이동한다.)
export function ProfileEditView() {
   const { user } = useSession();
   if (!user) return null;

   return <ProfileEditContent key={user.nickname} />;
}

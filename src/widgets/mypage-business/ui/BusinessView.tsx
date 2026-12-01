'use client';

import { useEffect, useState } from 'react';
import { useMyProfile } from '@/entities/user/model/useMyProfile';
import { useSession } from '@/entities/user/model/useSession';
import type { MemberBusiness, MemberProfile } from '@/entities/user/types';
import { BusinessVerifyForm } from '@/features/business-verify';
import { formatDotDate, parseIsoDate } from '@/shared/lib/date';
import { maskBusinessNumber } from '@/shared/lib/businessNumber';
import { Button } from '@/shared/ui/Button';
import { ConfirmModal } from '@/shared/ui/ConfirmModal';
import { startReverify, stopReverify, useReverifying } from '../model/reverifyStore';

const CARD_CLASS = 'rounded-2xl border border-brand-line bg-white p-6 sm:p-8';

// 불러오는 동안 보이는 자리 표시. 카드 두 개 모양을 따라 그린다.
function BusinessSkeleton() {
   return (
      <div role="status" className="mt-8">
         <span className="sr-only">사업자 인증 정보를 불러오는 중이에요</span>
         <div aria-hidden className="animate-pulse space-y-6">
            <div className={`${CARD_CLASS} space-y-5`}>
               <div className="h-3 w-20 rounded bg-field-readonly" />
               <div className="h-16 rounded-xl bg-field-readonly" />
            </div>
         </div>
      </div>
   );
}

// "123-45-6●●●● · 인증일 2026.10.01". 인증한 시각을 모르면 번호만 보여 준다.
function describeBusiness(business: MemberBusiness): string {
   const masked = maskBusinessNumber(business.businessNumber);
   const date = business.verifiedAt ? parseIsoDate(business.verifiedAt.slice(0, 10)) : null;
   return date ? `${masked} · 인증일 ${formatDotDate(date)}` : masked;
}

interface BusinessContentProps {
   profile: MemberProfile;
}

function BusinessContent({ profile }: BusinessContentProps) {
   const reverifying = useReverifying();
   // 방금 인증에 성공한 결과. 조회 화면을 다시 불러오지 않아도 바로 보여 주려고 쥐고 있는다.
   const [verifiedNow, setVerifiedNow] = useState<MemberBusiness | null>(null);
   const [confirmingEdit, setConfirmingEdit] = useState(false);

   // 이 화면을 떠나면 "다시 인증하는 중" 표시도 함께 끝낸다. (다시 들어오면 서버의 인증 상태대로 보여 준다.)
   useEffect(() => stopReverify, []);

   const business = verifiedNow ?? profile.business;
   const showVerified = business !== null && !reverifying;

   const finishReverify = () => {
      stopReverify();
      setConfirmingEdit(false);
   };

   return (
      <div className="mt-8 space-y-6">
         <section className={CARD_CLASS}>
            <h2 className="text-sm font-bold text-brand-brown">인증한 업장</h2>

            {showVerified ? (
               <>
                  <div className="mt-5 flex items-center justify-between gap-4 rounded-xl bg-field-readonly/60 px-5 py-4">
                     <div className="min-w-0">
                        {/* 서버가 업장명을 주지 않아서 닉네임을 업장명으로 보여 준다. */}
                        <p className="truncate text-sm font-bold text-brand-brown">
                           {profile.nickname}
                        </p>
                        <p className="mt-1 text-xs text-black/50">{describeBusiness(business)}</p>
                     </div>
                     <Button variant="outline" onClick={() => setConfirmingEdit(true)}>
                        수정
                     </Button>
                  </div>
                  <p className="mt-3 text-xs text-black/40">정보를 수정하면 다시 인증해야 해요.</p>
               </>
            ) : (
               <p className="mt-5 rounded-xl bg-field-readonly/60 px-5 py-4 text-sm text-black/40">
                  아직 인증한 업장이 없어요.
               </p>
            )}
         </section>

         {!showVerified && (
            <BusinessVerifyForm
               memberName={profile.name}
               onVerified={(result) => {
                  setVerifiedNow(result);
                  finishReverify();
               }}
               // 같은 번호를 다시 보냈다면 서버의 인증은 그대로이므로, 원래의 인증 완료 화면으로 돌아간다.
               onUnchanged={finishReverify}
            />
         )}

         {confirmingEdit && (
            <ConfirmModal
               title="사업자 정보를 수정할까요?"
               description={
                  '수정하면 인증 상태가 초기화되고 다시 인증해야 해요.\n재인증을 마치기 전까지는 사이트를 배포할 수 없어요.'
               }
               confirmLabel="수정하기"
               cancelLabel="취소"
               onConfirm={() => {
                  setConfirmingEdit(false);
                  startReverify();
               }}
               onCancel={() => setConfirmingEdit(false)}
            />
         )}
      </div>
   );
}

function BusinessLoader() {
   const { status, profile, message, retry } = useMyProfile();

   if (status === 'loading') return <BusinessSkeleton />;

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

   return <BusinessContent profile={profile} />;
}

// 마이페이지 사업자 인증 화면의 본문. 로그인 여부는 마이페이지 공용 틀(MypageLayout)이 지키므로 여기서는 사용자가 있을 때만 그린다.
// 계정별 key를 주어, 다른 탭에서 다른 계정으로 로그인하면 이전 계정의 인증 정보와 입력이 남지 않고 새로 시작한다.
export function BusinessView() {
   const { user } = useSession();
   if (!user) return null;

   return <BusinessLoader key={user.nickname} />;
}

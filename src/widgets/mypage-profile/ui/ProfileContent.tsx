'use client';

import { useState, type ReactNode } from 'react';
import { useMyProfile } from '@/entities/user/model/useMyProfile';
import type { MemberProfile } from '@/entities/user/types';
import { PasswordChangePanel } from '@/features/password-change';
import { formatDotDate, parseIsoDate } from '@/shared/lib/date';
import { formatPhone } from '@/shared/lib/phone';
import { Button } from '@/shared/ui/Button';
import { ProfileSkeleton } from './ProfileSkeleton';
import { ROW_CLASS } from './profileLayout';

const PASSWORD_PANEL_ID = 'password-change-panel';

// 비어 있는 값(등록하지 않은 업장 전화번호·주소)
const EMPTY = <span className="text-black/30">-</span>;

function Row({ label, children }: { label: string; children: ReactNode }) {
   return (
      <dl className={ROW_CLASS}>
         <dt className="text-xs font-bold text-black/50">{label}</dt>
         <dd className="min-w-0 text-sm font-medium break-words text-black">{children}</dd>
      </dl>
   );
}

// "동의함 · 2026.09.20". 응답에는 AI 사용에 동의한 시각이 따로 없어서, 가입할 때 함께 동의한 개인정보 동의 시각을 쓴다.
// TODO: 회원 정보 수정에서 AI 사용 동의를 바꿀 수 있게 되면, 서버가 바뀐 시각을 주는지 확인하고 그 값으로 바꾼다.
function consentText(profile: MemberProfile): string {
   if (!profile.aiUsageAgreed) return '동의 안 함';
   const date = profile.privacyAgreedAt ? parseIsoDate(profile.privacyAgreedAt.slice(0, 10)) : null;
   return date ? `동의함 · ${formatDotDate(date)}` : '동의함';
}

// 회원 정보 조회 화면의 "계정 정보" 카드. 이름, 이메일, 비밀번호, 전화번호, 주소, AI 이용 동의를 행으로 보여 준다.
// - 비밀번호 행의 "변경"을 누르면 그 아래에 비밀번호 변경 폼이 펼쳐진다. (펼쳐 있는 동안 "변경" 버튼은 숨긴다.)
// - 구글로 가입한 회원은 비밀번호가 없어서, 변경 버튼 대신 안내 문구를 보여 준다.
export function ProfileContent() {
   const { status, profile, message, retry } = useMyProfile();
   const [changingPassword, setChangingPassword] = useState(false);

   return (
      <section className="mt-10">
         <h2 className="text-sm font-bold text-brand-brown">계정 정보</h2>

         {status === 'loading' && <ProfileSkeleton />}

         {status === 'error' && (
            <div role="alert" className="flex flex-col items-center px-4 py-20 text-center">
               <p className="text-sm text-black/60">{message}</p>
               <Button variant="outline" size="field" onClick={retry} className="mt-5">
                  다시 시도
               </Button>
            </div>
         )}

         {status === 'ready' && (
            <div className="mt-4 divide-y divide-brand-line overflow-hidden rounded-2xl border border-brand-line bg-white">
               <Row label="이름">{profile.name}</Row>
               <Row label="이메일">{profile.email}</Row>

               <Row label="비밀번호">
                  {profile.authProvider === 'GOOGLE' ? (
                     <span className="font-normal text-black/50">
                        Google 계정으로 로그인 중이에요
                     </span>
                  ) : (
                     <div className="flex items-center justify-between gap-3">
                        <span aria-label="비밀번호는 보여 주지 않아요" className="tracking-widest">
                           ••••••••
                        </span>
                        {!changingPassword && (
                           <Button
                              variant="outline"
                              aria-expanded={false}
                              aria-controls={PASSWORD_PANEL_ID}
                              onClick={() => setChangingPassword(true)}
                           >
                              변경
                           </Button>
                        )}
                     </div>
                  )}
               </Row>

               {changingPassword && profile.authProvider === 'LOCAL' && (
                  <div id={PASSWORD_PANEL_ID} className="bg-brand-cream">
                     <div className="grid gap-x-4 px-5 py-6 sm:grid-cols-[11rem_1fr] sm:px-8">
                        <div aria-hidden className="hidden sm:block" />
                        <PasswordChangePanel onCancel={() => setChangingPassword(false)} />
                     </div>
                  </div>
               )}

               <Row label="개인 전화번호">{profile.phone ? formatPhone(profile.phone) : EMPTY}</Row>
               <Row label="업장 전화번호">
                  {profile.businessPhone ? formatPhone(profile.businessPhone) : EMPTY}
               </Row>
               <Row label="업장 주소">{profile.address ?? EMPTY}</Row>
               <Row label="AI 이용 동의">{consentText(profile)}</Row>
            </div>
         )}
      </section>
   );
}

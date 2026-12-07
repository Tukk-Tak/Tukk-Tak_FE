'use client';

import { ArrowRight, Clock, Mail } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { useSession } from '@/entities/user/model/useSession';
import { copyText } from '@/shared/lib/copyText';
import { Button } from '@/shared/ui/Button';
import { useToast } from '@/shared/ui/toastContext';
import { SUPPORT_EMAIL, SUPPORT_HOURS, SUPPORT_REPLY_NOTE } from '../model/questions';
import { BotBubble } from './Chat';
import { HelperIcon } from './HelperIcon';

const CARD_CLASS = 'flex w-full gap-3 rounded-xl border border-brand-line bg-white p-3.5 text-left';
const LINK_CARD_CLASS = `${CARD_CLASS} cursor-pointer items-center transition-colors hover:border-brand-orange disabled:cursor-not-allowed disabled:opacity-50`;

function CardIcon({ children }: { children: ReactNode }) {
   return (
      <span
         aria-hidden
         className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-orange-light text-brand-orange"
      >
         {children}
      </span>
   );
}

function CardText({ title, children }: { title: string; children: ReactNode }) {
   return (
      <span className="block min-w-0 flex-1">
         <span className="block text-xs font-bold text-brand-brown">{title}</span>
         <span className="mt-1 block text-xs break-keep text-black/60">{children}</span>
      </span>
   );
}

interface ContactViewProps {
   onNavigate: () => void;
   // 비로그인 사용자가 커뮤니티에 질문을 남기려 할 때
   onLoginRequired: () => void;
}

// 다른 문의 방법: 이메일, 커뮤니티 질문, 운영 시간
export function ContactView({ onNavigate, onLoginRequired }: ContactViewProps) {
   const toast = useToast();
   const { status, user } = useSession();

   const copyEmail = async () => {
      if (await copyText(SUPPORT_EMAIL)) {
         toast.show('이메일 주소를 복사했어요', { tone: 'success' });
      } else {
         toast.show('복사하지 못했어요', {
            tone: 'error',
            description: '이메일 주소를 직접 복사해주세요',
         });
      }
   };

   const community = (
      <>
         <CardIcon>
            <HelperIcon className="size-4" />
         </CardIcon>
         <CardText title="커뮤니티에 질문 남기기">다른 사장님들께도 물어볼 수 있어요</CardText>
         <ArrowRight aria-hidden className="size-4 shrink-0 text-black/30" />
      </>
   );

   return (
      <>
         <BotBubble>{'답을 찾지 못하셨나요?\n아래 방법으로 문의해주세요.'}</BotBubble>
         <ul className="flex w-full flex-col gap-2.5">
            <li className={`${CARD_CLASS} items-center`}>
               <CardIcon>
                  <Mail className="size-4" />
               </CardIcon>
               <CardText title="이메일 문의">{SUPPORT_EMAIL}</CardText>
               <Button
                  variant="outline"
                  size="inline"
                  aria-label="이메일 주소 복사"
                  onClick={copyEmail}
               >
                  복사
               </Button>
            </li>
            <li>
               {user ? (
                  <Link href="/community/write" onClick={onNavigate} className={LINK_CARD_CLASS}>
                     {community}
                  </Link>
               ) : (
                  <button
                     type="button"
                     disabled={status === 'loading'}
                     onClick={onLoginRequired}
                     className={LINK_CARD_CLASS}
                  >
                     {community}
                  </button>
               )}
            </li>
            <li className={CARD_CLASS}>
               <CardIcon>
                  <Clock className="size-4" />
               </CardIcon>
               <CardText title="운영 시간">
                  {SUPPORT_HOURS}
                  <span className="mt-1.5 block text-black/40">{SUPPORT_REPLY_NOTE}</span>
               </CardText>
            </li>
         </ul>
      </>
   );
}

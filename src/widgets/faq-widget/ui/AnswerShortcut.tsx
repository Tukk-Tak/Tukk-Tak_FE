'use client';

import Link from 'next/link';
import { useSession } from '@/entities/user/model/useSession';
import { CREATE_PATH, LOGIN_PATH } from '@/shared/config/routes';
import type { FaqQuestionId } from '../model/questions';
import { CHIP_CLASS, Chip } from './Chat';

const SHORTCUT_CLASS = `${CHIP_CLASS} inline-block text-xs font-bold`;

interface AnswerShortcutProps {
   questionId: FaqQuestionId;
   // 이동하면서 창을 닫는다.
   onNavigate: () => void;
}

// 답변 아래의 바로가기 버튼. 바로 갈 곳이 있는 질문에만 있다.
export function AnswerShortcut({ questionId, onNavigate }: AnswerShortcutProps) {
   const { status, user } = useSession();

   if (questionId === 'pricing') {
      return (
         <Link href="/pricing" onClick={onNavigate} className={SHORTCUT_CLASS}>
            요금제 보러 가기
         </Link>
      );
   }
   if (questionId !== 'create') return null;

   // 로그인 여부를 확인하는 동안에는 잘못된 곳으로 가지 않도록 누를 수 없게 둔다. (메인의 "AI로 초안 만들기"와 같다.)
   if (status === 'loading') {
      return (
         <Chip className="text-xs font-bold" disabled>
            사이트 만들어보기
         </Chip>
      );
   }
   return (
      <Link href={user ? CREATE_PATH : LOGIN_PATH} onClick={onNavigate} className={SHORTCUT_CLASS}>
         사이트 만들어보기
      </Link>
   );
}

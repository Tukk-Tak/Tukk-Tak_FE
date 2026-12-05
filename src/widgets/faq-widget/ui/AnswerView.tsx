import { Button } from '@/shared/ui/Button';
import type { FaqQuestion } from '../model/questions';
import type { FaqChat } from '../model/useFaqChat';
import { AnswerShortcut } from './AnswerShortcut';
import { BotBubble, Chip, UserBubble } from './Chat';

interface AnswerViewProps {
   chat: FaqChat;
   question: FaqQuestion;
   onRetry: () => void;
   onNavigate: () => void;
}

// 답변 화면: 고른 질문, 답변, 바로가기, 다음에 할 일
export function AnswerView({ chat, question, onRetry, onNavigate }: AnswerViewProps) {
   const answer = chat.answers[question.id] ?? { status: 'loading' };

   return (
      <>
         <UserBubble>{question.text}</UserBubble>

         {answer.status === 'loading' && (
            <BotBubble>
               <span className="sr-only">답변을 불러오는 중이에요</span>
               <span aria-hidden className="flex h-6 items-center gap-1">
                  {['', '[animation-delay:150ms]', '[animation-delay:300ms]'].map((delay) => (
                     <span
                        key={delay}
                        className={`size-1.5 animate-bounce rounded-full bg-brand-brown/40 ${delay}`}
                     />
                  ))}
               </span>
            </BotBubble>
         )}

         {answer.status === 'error' && (
            <>
               <BotBubble>{answer.message}</BotBubble>
               <Button variant="outline" size="inline" onClick={onRetry}>
                  다시 시도
               </Button>
            </>
         )}

         {answer.status === 'ready' && (
            <>
               <BotBubble>{answer.text}</BotBubble>
               <div className="empty:hidden">
                  <AnswerShortcut questionId={question.id} onNavigate={onNavigate} />
               </div>
            </>
         )}

         <div className="flex flex-wrap gap-2">
            <Chip onClick={chat.showMenu}>다른 질문 보기</Chip>
            <Chip onClick={chat.showContact}>그 외 문의</Chip>
         </div>
      </>
   );
}

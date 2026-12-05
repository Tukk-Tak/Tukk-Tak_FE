import { FAQ_QUESTIONS } from '../model/questions';
import type { FaqChat } from '../model/useFaqChat';
import { BotBubble, Chip } from './Chat';

// 처음 화면: 인사와 고를 수 있는 질문
export function MenuView({ chat }: { chat: FaqChat }) {
   return (
      <>
         <BotBubble>{'안녕하세요! 뚝딱 도우미예요.\n궁금한 걸 골라주세요.'}</BotBubble>
         <ul className="flex flex-col items-start gap-2">
            {FAQ_QUESTIONS.map((question) => (
               <li key={question.id}>
                  <Chip onClick={() => chat.ask(question)}>{question.text}</Chip>
               </li>
            ))}
            <li>
               <Chip onClick={chat.showContact}>그 외 문의</Chip>
            </li>
         </ul>
      </>
   );
}

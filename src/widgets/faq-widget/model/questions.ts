export type FaqQuestionId = 'service' | 'pricing' | 'create';

export interface FaqQuestion {
   id: FaqQuestionId;
   // 버튼에 적고 서버에도 그대로 보낸다. 서버 DB의 질문과 글자까지 같아야 해서, 바꿀 때는 백엔드와 함께 바꾼다.
   text: string;
}

export const FAQ_QUESTIONS: FaqQuestion[] = [
   { id: 'service', text: '뚝딱은 어떤 서비스인가요?' },
   { id: 'pricing', text: '요금제가 어떻게 되나요?' },
   { id: 'create', text: '사이트는 어떻게 만드나요?' },
];

// "다른 문의 방법"에 보여 주는 고정 안내.
export const SUPPORT_EMAIL = 'help@ttukttak.app';
export const SUPPORT_HOURS = '평일 10:00 ~ 18:00 · 주말·공휴일 휴무';
export const SUPPORT_REPLY_NOTE = '문의는 영업일 기준 1~2일 안에 답변드려요';

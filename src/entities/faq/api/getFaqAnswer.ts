import { ApiError, apiFetch } from '@/shared/lib/apiClient';

interface FaqAnswerData {
   answer?: unknown;
}

// FAQ 답변 조회 GET /faq/answer?question=
// 누구나 조회할 수 있어서 로그인 토큰을 붙이지 않는다. (만료된 토큰 때문에 재발급·로그아웃이 일어날 이유가 없다.)
// 질문은 서버 DB에 있는 문구와 글자까지 같아야 한다. 없는 질문은 서버가 오류를 준다.
export async function getFaqAnswer(question: string): Promise<string> {
   const data = await apiFetch<FaqAnswerData | null>(
      `/faq/answer?question=${encodeURIComponent(question)}`,
      { auth: false },
   );
   if (typeof data?.answer !== 'string' || !data.answer) {
      throw new ApiError('UNKNOWN', '답변을 불러오지 못했어요. 잠시 후 다시 시도해주세요');
   }
   return data.answer;
}

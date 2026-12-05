import { ApiError, apiFetch } from '@/shared/lib/apiClient';
import { reportApiError } from '@/shared/lib/reportApiError';

interface FaqAnswerData {
   answer?: unknown;
}

// 정해진 문구를 돌려주는 조회라 오래 걸릴 이유가 없다. 이 시간이 지나면 그만 기다리고 다시 시도할 수 있게 한다.
const TIMEOUT_MS = 10_000;

// FAQ 답변 조회 GET /faq/answer?question=
// 누구나 조회할 수 있어서 로그인 토큰을 붙이지 않는다. (만료된 토큰 때문에 재발급·로그아웃이 일어날 이유가 없다.)
// 질문은 서버 DB에 있는 문구와 글자까지 같아야 한다. 없는 질문은 서버가 오류를 준다.
export async function getFaqAnswer(question: string): Promise<string> {
   const path = `/faq/answer?question=${encodeURIComponent(question)}`;
   const signal = AbortSignal.timeout(TIMEOUT_MS);
   let data: FaqAnswerData | null;
   try {
      data = await apiFetch<FaqAnswerData | null>(path, { auth: false, signal });
   } catch (error) {
      // 서버가 준 오류는 그대로 둔다. 시간 제한으로 끊긴 것만 시간 초과로 바꾼다.
      // (apiClient는 signal로 취소한 요청을 보고하지 않으므로 여기서 보고한다.)
      if (error instanceof ApiError || !signal.aborted) throw error;
      const timeout = new ApiError('TIMEOUT', '응답이 늦어지고 있어요. 잠시 후 다시 시도해주세요');
      reportApiError(timeout, { method: 'GET', path });
      throw timeout;
   }
   if (typeof data?.answer !== 'string' || !data.answer) {
      throw new ApiError('UNKNOWN', '답변을 불러오지 못했어요. 잠시 후 다시 시도해주세요');
   }
   return data.answer;
}

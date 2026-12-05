import { useCallback, useRef, useState } from 'react';
import { toApiError } from '@/shared/lib/apiClient';
import { useSingleFlight } from '@/shared/lib/useSingleFlight';
import { resetPassword, type ResetPasswordPayload } from '../api/resetPassword';
import { PASSWORD_RESET_ERROR } from './errorCodes';

// expired: 재설정 토큰을 더 쓸 수 없어 인증부터 다시 해야 한다.
export type ResetResult =
   { status: 'done' } | { status: 'expired'; message: string } | { status: 'failed' };

// 새 비밀번호 저장 요청. 중복 제출을 막고, 다시 시도할 수 있는 실패는 이유를 error로 남긴다.
export function useResetSubmit() {
   const { run, pending } = useSingleFlight();
   const [error, setError] = useState<string | null>(null);
   // 입력을 고칠 때(clearError)마다 올라가는 번호. 요청 중에 입력을 고쳤다면, 그 요청의 실패 메시지는
   // 이미 지나간 입력에 대한 것이므로 보여 주지 않는다.
   const generationRef = useRef(0);

   const submit = useCallback(
      async (payload: ResetPasswordPayload): Promise<ResetResult> => {
         setError(null);
         const generation = generationRef.current;
         const result = await run(async (): Promise<ResetResult> => {
            try {
               await resetPassword(payload);
               return { status: 'done' };
            } catch (caught) {
               const { code, message } = toApiError(caught);
               // 토큰이 끝난 것은 그 사이에 입력을 고쳤어도 달라지지 않는다.
               if (code === PASSWORD_RESET_ERROR.TOKEN_INVALID) {
                  return { status: 'expired', message };
               }
               if (generation === generationRef.current) setError(message);
               return { status: 'failed' };
            }
         });
         return result ?? { status: 'failed' };
      },
      [run],
   );

   const clearError = useCallback(() => {
      generationRef.current += 1;
      setError(null);
   }, []);

   return { submit, submitting: pending, error, clearError };
}

// 비밀번호 변경 API가 돌려주는 에러 코드. 어느 입력 칸 아래에 보여 줄지 정하는 데 쓴다.
export const PASSWORD_CHANGE_ERROR = {
   // 현재 비밀번호가 틀림 (400)
   CURRENT_MISMATCH: 'AUTH-CURRENT-PASSWORD-MISMATCH',
   // 새 비밀번호가 현재와 같음 (400)
   SAME_AS_CURRENT: 'AUTH-PASSWORD-SAME-AS-CURRENT',
} as const;

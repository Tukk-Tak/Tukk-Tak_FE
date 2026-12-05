// 서버가 내려주는 에러 코드. 코드별 분기가 필요하면 흩어 쓰지 않고 여기 상수를 쓴다. (그 밖의 실패는 서버 문구만 보여 준다.)
export const PASSWORD_RESET_ERROR = {
   EMAIL_NOT_REGISTERED: 'AUTH-EMAIL-NOT-REGISTERED',
   // 구글로 가입한 계정이라 비밀번호가 없다.
   SOCIAL_ACCOUNT: 'AUTH-PASSWORD-RESET-SOCIAL-ACCOUNT',
   // 인증으로 받은 재설정 토큰이 만료됐거나 이미 썼다. 인증부터 다시 해야 한다.
   TOKEN_INVALID: 'AUTH-PASSWORD-RESET-TOKEN-INVALID',
} as const;

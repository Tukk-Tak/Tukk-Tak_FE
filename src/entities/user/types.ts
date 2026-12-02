export interface User {
   nickname: string;
   // 가입할 때 적은 본명. 마이페이지 사이드바에서 "김뚝딱 사장님"처럼 보여 준다.
   name: string;
   // 사업자 인증을 마쳤는지. 프로필 메뉴가 "사업자 인증 완료"/"사업자 미인증"을 보여 줄 때 쓴다.
   isBusinessVerified: boolean;
   // 가입한 방식. 마이페이지에서 비밀번호 변경 영역을 보여 줄지 정하는 데 쓴다. (구글 계정은 비밀번호가 없다.)
   authProvider: AuthProvider;
   // 회원 구분. 서버가 주는 값 그대로이다. (예: BUSINESS) 관리자 여부는 isAdmin으로 확인한다. 값이 없으면 일반 회원으로 본다.
   role: string;
}

export type AuthProvider = 'LOCAL' | 'GOOGLE';

// 마이페이지 회원 정보 화면이 보여 주는 내 정보. 세션의 User보다 많은 값을 담아서, 그 화면에서만 따로 불러온다.
// (비밀번호는 서버가 주지 않는다.)
export interface MemberProfile {
   email: string;
   authProvider: AuthProvider;
   name: string;
   nickname: string;
   // 서버가 주는 그대로. 숫자만("01000000001")일 수 있어서 보여 줄 때 하이픈을 맞춘다.
   phone: string;
   // 등록하지 않았으면 null이다.
   businessPhone: string | null;
   address: string | null;
   // 개인정보 수집·이용에 동의한 시각(ISO). 응답에는 AI 사용에 동의한 시각이 따로 없다.
   privacyAgreedAt: string | null;
   aiUsageAgreed: boolean;
   // 인증한 사업자 정보. 사업자 인증을 한 적이 없으면 null이다.
   business: MemberBusiness | null;
}

// 인증을 마친 사업자 정보. 사업자 인증 API의 응답과 내 정보 조회의 business가 같은 모양이다.
export interface MemberBusiness {
   // 숫자 10자리("1234567890"). 하이픈은 보여 줄 때 붙인다.
   businessNumber: string;
   // 'YYYY-MM-DD'
   openDate: string | null;
   ceoName: string | null;
   // 인증한 시각(ISO)
   verifiedAt: string | null;
}

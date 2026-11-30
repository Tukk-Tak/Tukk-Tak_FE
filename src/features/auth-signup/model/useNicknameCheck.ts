// 닉네임 중복확인은 마이페이지 회원 정보 수정과 함께 쓰므로 entities/user에 있다. (기존 import 경로가 그대로 동작하게 다시 내보낸다.)
export {
   useNicknameCheck,
   type NicknameCheckState,
   type NicknameCheckStatus,
} from '@/entities/user/model/useNicknameCheck';

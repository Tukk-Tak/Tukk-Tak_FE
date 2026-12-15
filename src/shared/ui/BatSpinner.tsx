import Image from 'next/image';
import logoBat from '@/shared/assets/brand/logo-bat.svg';

// 손잡이 끝을 축으로 오른쪽으로 60도 돌았다가 돌아오는 방망이. 크기는 className으로 정한다.
// 장식이라 스크린 리더가 읽지 않으므로, 쓰는 쪽이 안내 글자(role="status" 등)를 따로 둔다.
// (움직임 줄이기 설정에서는 멈춘다.)
export function BatSpinner({ className = '' }: { className?: string }) {
   return (
      <Image
         src={logoBat}
         alt=""
         loading="eager"
         aria-hidden
         className={`origin-[32%_79%] animate-bat-swing motion-reduce:animate-none ${className}`}
      />
   );
}

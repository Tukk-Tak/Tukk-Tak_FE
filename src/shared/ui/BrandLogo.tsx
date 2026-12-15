import Image from 'next/image';
import logoBat from '@/shared/assets/brand/logo-bat.svg';

// 서비스 로고(도깨비 방망이). 장식이라 alt를 비워 스크린 리더가 읽지 않게 한다.
// 이 로고가 든 링크는 옆의 글자나 aria-label로 이름을 갖는다.
export function BrandLogo() {
   return <Image src={logoBat} alt="" className="block size-8" />;
}

// ⚠️ 이 파일에는 상태 관리나 API 호출 로직을 직접 작성하지 않습니다. 조립만 합니다.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

// 어떤 페이지와도 맞지 않는 주소는 모두 여기로 들어와서 404가 된다.
// Next는 알 수 없는 주소를 레이아웃 밖의 루트 not-found로 보내 헤더가 빠지는데,
// 이 라우트가 (main) 안에 있으면 (main) 레이아웃(헤더)을 거쳐 (main)/not-found.tsx 가 보인다. (상태 코드는 404 그대로이다.)
// 제목을 여기서도 정한다. notFound()를 부르는 페이지는 (main)/not-found.tsx의 제목이 처음 그려질 때만 반영되고,
// 화면이 완성된 뒤에는 이 페이지의 제목(없으면 루트의 '뚝딱')으로 바뀌어 탭 이름이 달라지기 때문이다.
export const metadata: Metadata = {
   title: '페이지를 찾을 수 없어요 | 뚝딱',
};

export default function UnknownRoutePage() {
   notFound();
}

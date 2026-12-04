import { createImageUrl, type BlockImage } from '@/entities/block';

// 올린 파일로 블록 사진 값을 만든다. 저장하기 전까지는 브라우저의 임시 주소를 쓰고, 저장할 때 서버 주소로 바꿔서 보낸다.
export function toBlockImage(file: File, scale?: number): BlockImage {
   return { url: createImageUrl(file), scale };
}

// 드래그 중인 항목에 적용할 이동 값을 CSS transform 문자열로 바꾼다.
export function toTranslate(transform: { x: number; y: number } | null): string | undefined {
   return transform
      ? `translate3d(${Math.round(transform.x)}px, ${Math.round(transform.y)}px, 0)`
      : undefined;
}

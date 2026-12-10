export const TITLE_MAX_LENGTH = 25;
export const CONTENT_MAX_LENGTH = 500;
export const TAG_MAX_COUNT = 5;
// 태그 하나의 최대 글자 수
export const TAG_MAX_LENGTH = 10;
// 서버로 보내는 사진의 최대 용량. 고른 사진은 줄여서 보내므로 이 기준은 줄인 뒤의 크기로 검사한다.
export const PHOTO_MAX_BYTES = 5 * 1024 * 1024;
// 고를 수 있는 원본 사진의 최대 용량. 서버 기준보다 큰 휴대폰 사진도 줄이면 올릴 수 있어서 넉넉히 받는다.
// 너무 큰 파일은 줄이는 동안 메모리를 많이 써서 막아 둔다.
export const PHOTO_ORIGINAL_MAX_BYTES = 20 * 1024 * 1024;

const PHOTO_MIME_TYPES = ['image/jpeg', 'image/png'];
const PHOTO_EXTENSIONS = ['.jpg', '.jpeg', '.png'];

// type: 형식이 다름 / size: 원본이 너무 큼 / compressedSize: 줄였는데도 서버 기준보다 큼
export type PhotoErrorCode = 'type' | 'size' | 'compressedSize';

// 고른 원본 사진을 받을 수 있는지 확인한다. 형식은 MIME과 확장자를 모두 본다.
// TODO: 브라우저에서 보는 검사는 우회할 수 있다. 실제 연동에서는 서버가 파일 내용과 크기를 다시 검사해야 한다.
export function validatePhoto(file: File): PhotoErrorCode | null {
   const extension = file.name.toLowerCase().match(/\.[^.]+$/)?.[0] ?? '';
   if (!PHOTO_MIME_TYPES.includes(file.type) || !PHOTO_EXTENSIONS.includes(extension)) {
      return 'type';
   }
   if (file.size > PHOTO_ORIGINAL_MAX_BYTES) return 'size';
   return null;
}

// 에디터에서 올린 사진 파일을 관리한다. 사진을 고르면 바로 서버에 올리지 않고 브라우저의 임시 주소(blob)로 보여 주며,
// 저장할 때 올릴 수 있도록 임시 주소마다 원본 파일을 기억해 둔다.
// 임시 주소는 해제하지 않는다. 되돌리기·다시하기가 이전 사진을 다시 쓸 수 있기 때문이다.

import { BLOCK_IMAGE_TYPES, IMAGE_MAX_BYTES } from './limits';

const filesByUrl = new Map<string, File>();
const urlsByFile = new Map<string, string>();

const IMAGE_TYPE_ERROR = '올릴 수 없는 파일이에요. png, jpg, jpeg 이미지만 올려 주세요.';
const IMAGE_SIZE_ERROR = '사진은 최대 5MB까지 올릴 수 있어요.';

// 올릴 수 없는 파일이면 이유를, 올릴 수 있으면 null을 돌려준다.
export function getImageFileError(file: File): string | null {
   if (!(BLOCK_IMAGE_TYPES as readonly string[]).includes(file.type)) return IMAGE_TYPE_ERROR;
   if (file.size > IMAGE_MAX_BYTES) return IMAGE_SIZE_ERROR;
   return null;
}

// 파일의 임시 주소를 만든다. 같은 파일을 다시 고르면 같은 주소를 돌려줘서, 저장할 때 한 번만 올라간다.
export function createImageUrl(file: File): string {
   const key = `${file.name}|${file.size}|${file.lastModified}`;
   const existing = urlsByFile.get(key);
   if (existing) return existing;

   const url = URL.createObjectURL(file);
   urlsByFile.set(key, url);
   filesByUrl.set(url, file);
   return url;
}

export function getImageFile(url: string): File | undefined {
   return filesByUrl.get(url);
}

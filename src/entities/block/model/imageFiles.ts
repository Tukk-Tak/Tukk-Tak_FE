// 에디터에서 올린 사진 파일을 관리한다. 사진을 고르면 바로 서버에 올리지 않고 브라우저의 임시 주소(blob)로 보여 주며,
// 저장할 때 올릴 수 있도록 임시 주소마다 원본 파일을 기억해 둔다.
// 임시 주소는 해제하지 않는다. 되돌리기·다시하기가 이전 사진을 다시 쓸 수 있기 때문이다.

import { compressImage } from '@/shared/lib/compressImage';
import { BLOCK_IMAGE_TYPES, IMAGE_MAX_BYTES, IMAGE_ORIGINAL_MAX_BYTES } from './limits';

const filesByUrl = new Map<string, File>();
const urlsByFile = new Map<File, string>();

const MB = 1024 * 1024;
const IMAGE_TYPE_ERROR = '올릴 수 없는 파일이에요. png, jpg, jpeg 이미지만 올려 주세요.';
const IMAGE_SIZE_ERROR = `사진은 최대 ${IMAGE_ORIGINAL_MAX_BYTES / MB}MB까지 올릴 수 있어요.`;
const COMPRESSED_SIZE_ERROR = `사진을 줄여도 ${IMAGE_MAX_BYTES / MB}MB가 넘어요. 다른 사진을 올려 주세요.`;

// 고른 원본 파일을 받을 수 있는지. 받을 수 없으면 이유를, 받을 수 있으면 null을 돌려준다.
function getOriginalFileError(file: File): string | null {
   if (!(BLOCK_IMAGE_TYPES as readonly string[]).includes(file.type)) return IMAGE_TYPE_ERROR;
   if (file.size > IMAGE_ORIGINAL_MAX_BYTES) return IMAGE_SIZE_ERROR;
   return null;
}

export type PreparedImage = { file: File; error: null } | { file: null; error: string };

// 고른 사진을 검사하고 줄여서 올릴 수 있는 파일로 만든다.
// 줄인 뒤에도 서버 기준(5MB)을 넘으면(투명한 큰 PNG 등) 받지 않는다.
export async function prepareImageFile(file: File): Promise<PreparedImage> {
   const originalError = getOriginalFileError(file);
   if (originalError) return { file: null, error: originalError };

   const compressed = await compressImage(file);
   if (compressed.size > IMAGE_MAX_BYTES) return { file: null, error: COMPRESSED_SIZE_ERROR };
   return { file: compressed, error: null };
}

// 파일의 임시 주소를 만든다. 같은 File 객체에는 같은 주소를 돌려줘서, 저장할 때 한 번만 올라간다.
// 이름·크기·수정 시각이 같아도 다른 사진일 수 있어서, 그 값들로는 같은 파일인지 판단하지 않는다.
export function createImageUrl(file: File): string {
   const existing = urlsByFile.get(file);
   if (existing) return existing;

   const url = URL.createObjectURL(file);
   urlsByFile.set(file, url);
   filesByUrl.set(url, file);
   return url;
}

export function getImageFile(url: string): File | undefined {
   return filesByUrl.get(url);
}

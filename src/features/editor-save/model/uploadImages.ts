import { getImageFile } from '@/entities/block';
import { uploadSiteImage } from '@/entities/site';
import { ApiError } from '@/shared/lib/apiClient';

// 한 번에 올리는 사진 수
const CONCURRENCY = 4;

// 임시 주소의 사진들을 서버에 올리고, 올라간 주소를 uploaded에 담는다. 이미 올린 사진은 다시 올리지 않는다.
// 하나라도 실패하면 오류를 던진다. 성공한 사진의 주소는 uploaded에 남아 있어서 다시 시도할 때 그대로 쓴다.
export async function uploadImages(localUrls: string[], uploaded: Map<string, string>) {
   const queue = localUrls.filter((url) => !uploaded.has(url));
   let failure: unknown = null;

   const worker = async () => {
      // 하나가 실패하면 남은 사진은 더 올리지 않는다.
      for (let url = queue.shift(); url && !failure; url = queue.shift()) {
         try {
            const file = getImageFile(url);
            if (!file) {
               throw new ApiError(
                  'INVALID_IMAGE',
                  '사진을 찾을 수 없어요. 사진을 다시 올려 주세요.',
               );
            }
            uploaded.set(url, await uploadSiteImage(file));
         } catch (error) {
            failure ??= error;
         }
      }
   };

   await Promise.all(Array.from({ length: CONCURRENCY }, worker));
   if (failure) throw failure;
}

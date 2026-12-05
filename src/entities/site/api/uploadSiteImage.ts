import { ApiError, apiUploadForm } from '@/shared/lib/apiClient';

// 사이트 사진 업로드 POST /site/image (multipart/form-data). 한 장씩 올리고, 올라간 주소를 돌려준다.
export async function uploadSiteImage(file: File): Promise<string> {
   const form = new FormData();
   form.append('image', file);

   try {
      const data = await apiUploadForm<{ url?: unknown }>('/site/image', form);
      if (typeof data?.url !== 'string' || !data.url) {
         throw new ApiError('UNKNOWN', '사진을 올리지 못했어요. 잠시 후 다시 시도해주세요');
      }
      return data.url;
   } catch (error) {
      // 서버나 앞단 프록시가 공통 모양이 아닌 413을 줄 수 있다.
      if (error instanceof ApiError && error.code === 'PAYLOAD_TOO_LARGE') {
         throw new ApiError('INVALID_IMAGE', '사진은 최대 5MB까지 올릴 수 있어요.', 413);
      }
      throw error;
   }
}

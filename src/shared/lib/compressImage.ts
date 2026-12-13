// 사진을 올리기 전에 줄인다. 휴대폰 사진(수 MB)을 그대로 올리면 업로드가 느리고, 배포된 사이트도 무거워진다.
// - 긴 변이 MAX_SIDE보다 크면 비율을 유지한 채 줄인다. 이보다 작으면 크기는 그대로 둔다.
// - 결과는 JPEG다. 서버가 png·jpg만 받아서 WebP는 쓰지 않는다.
//   투명한 부분이 있는 PNG(로고 등)는 JPEG로 바꾸면 투명한 곳이 검게 칠해지므로 PNG로 둔다.
// - 다시 그리면서 휴대폰 사진의 회전 정보는 반영되고, 위치(GPS) 같은 촬영 정보는 빠진다.
// - 줄인 결과가 원본보다 크거나, 브라우저가 사진을 읽지 못하면 원본을 그대로 돌려준다. (올릴 수 있는지는 서버가 다시 검사한다.)

const MAX_SIDE = 1920;
const JPEG_QUALITY = 0.82;

// 캔버스에 그린 그림에 투명한 픽셀이 하나라도 있는지
function hasTransparency(context: CanvasRenderingContext2D, width: number, height: number) {
   const { data } = context.getImageData(0, 0, width, height);
   for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 255) return true;
   }
   return false;
}

// 형식이 바뀌면 파일 이름의 확장자도 맞춘다. (서버나 다른 검사가 확장자를 볼 수 있어서)
function renameExtension(name: string, type: string) {
   const extension = type === 'image/png' ? '.png' : '.jpg';
   const base = name.replace(/\.[^.]+$/, '');
   return `${base || 'image'}${extension}`;
}

export async function compressImage(file: File): Promise<File> {
   if (file.type !== 'image/jpeg' && file.type !== 'image/png') return file;

   let bitmap: ImageBitmap;
   try {
      bitmap = await createImageBitmap(file);
   } catch {
      return file;
   }

   try {
      const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
      const width = Math.max(1, Math.round(bitmap.width * scale));
      const height = Math.max(1, Math.round(bitmap.height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      if (!context) return file;
      context.drawImage(bitmap, 0, 0, width, height);

      const keepPng = file.type === 'image/png' && hasTransparency(context, width, height);
      const type = keepPng ? 'image/png' : 'image/jpeg';
      const blob = await new Promise<Blob | null>((resolve) =>
         canvas.toBlob(resolve, type, JPEG_QUALITY),
      );
      if (!blob || blob.size >= file.size) return file;

      return new File([blob], renameExtension(file.name, type), {
         type,
         lastModified: file.lastModified,
      });
   } catch {
      return file;
   } finally {
      bitmap.close();
   }
}

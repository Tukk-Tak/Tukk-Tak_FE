// 참고 이미지에서 대표색을 뽑는다. 이미지를 작게 줄여 그린 뒤 비슷한 색끼리 묶어서, 많이 쓰인 색 순서로 서로 충분히 다른 색만 고른다.
// 서버로 이미지를 보내지 않고 브라우저 안에서만 처리한다. 읽지 못하는 이미지는 빈 목록을 돌려준다.

const SAMPLE_SIZE = 64;
// 16단계(4비트)로 뭉쳐서 비슷한 색을 한 묶음으로 센다.
const BUCKET_SHIFT = 4;
// 뽑힌 색끼리 이 거리 안이면 비슷한 색으로 보고 하나만 쓴다. (RGB 거리)
const MIN_DISTANCE = 60;
// 거의 투명한 픽셀은 색으로 세지 않는다.
const MIN_ALPHA = 128;

interface Bucket {
   count: number;
   r: number;
   g: number;
   b: number;
}

function toHex(r: number, g: number, b: number) {
   return `#${[r, g, b].map((value) => value.toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

export async function extractColors(file: File, limit: number): Promise<string[]> {
   try {
      const bitmap = await createImageBitmap(file);
      try {
         const scale = Math.min(1, SAMPLE_SIZE / Math.max(bitmap.width, bitmap.height));
         const width = Math.max(1, Math.round(bitmap.width * scale));
         const height = Math.max(1, Math.round(bitmap.height * scale));
         const canvas = document.createElement('canvas');
         canvas.width = width;
         canvas.height = height;
         const context = canvas.getContext('2d', { willReadFrequently: true });
         if (!context) return [];
         context.drawImage(bitmap, 0, 0, width, height);
         const { data } = context.getImageData(0, 0, width, height);

         const buckets = new Map<number, Bucket>();
         for (let i = 0; i < data.length; i += 4) {
            if (data[i + 3] < MIN_ALPHA) continue;
            const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
            const key =
               ((r >> BUCKET_SHIFT) << 8) | ((g >> BUCKET_SHIFT) << 4) | (b >> BUCKET_SHIFT);
            const bucket = buckets.get(key) ?? { count: 0, r: 0, g: 0, b: 0 };
            bucket.count += 1;
            bucket.r += r;
            bucket.g += g;
            bucket.b += b;
            buckets.set(key, bucket);
         }

         const picked: [number, number, number][] = [];
         const sorted = [...buckets.values()].sort((a, b) => b.count - a.count);
         for (const bucket of sorted) {
            const color: [number, number, number] = [
               Math.round(bucket.r / bucket.count),
               Math.round(bucket.g / bucket.count),
               Math.round(bucket.b / bucket.count),
            ];
            const similar = picked.some(
               (other) =>
                  Math.hypot(color[0] - other[0], color[1] - other[1], color[2] - other[2]) <
                  MIN_DISTANCE,
            );
            if (similar) continue;
            picked.push(color);
            if (picked.length >= limit) break;
         }
         return picked.map(([r, g, b]) => toHex(r, g, b));
      } finally {
         bitmap.close();
      }
   } catch {
      // 색을 못 뽑아도 입력은 계속할 수 있어야 한다. (직접 고르면 된다.)
      return [];
   }
}

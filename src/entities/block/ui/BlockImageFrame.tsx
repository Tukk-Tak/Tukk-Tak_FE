'use client';

import { RemoteImage } from '@/shared/ui/RemoteImage';
import { useBlockImageSizes } from '../model/imageSizes';
import { useImageLoad } from '../model/useImageLoad';
import type { BlockImage } from '../types';
import { ImagePlaceholder } from './ImagePlaceholder';

// 프레임 크기는 className(비율, 너비)으로 정해 두고, 사진은 자르지 않고 그 안에 맞춰 넣는다.
// 사진 비율이 프레임과 다르면 빈 공간이 생기고(배경이 보임), scale 만큼 프레임 안에서 확대·축소한다.
// 주소가 비어 있거나 사진을 불러오지 못하면 같은 크기의 대체 화면(ImagePlaceholder)을 보여 준다.
// 화면에 맞는 크기의 사진을 받도록 보이는 폭을 알려 준다.
// - widthFraction: 사이트 폭에서 이 사진이 차지하는 대략의 비율
// - stacksWhenNarrow: 넓으면 글과 나란히, 좁으면 위아래로 쌓여 전체 폭을 쓰는 사진
// - sizes: 크기가 고정된 칸(목록 썸네일 등)은 그 크기를 직접 넘긴다. 넘기면 위의 두 값은 쓰지 않는다.
export function BlockImageFrame({
   image,
   alt,
   className = '',
   widthFraction = 1,
   stacksWhenNarrow = false,
   sizes: fixedSizes,
}: {
   image: BlockImage;
   alt: string;
   className?: string;
   widthFraction?: number;
   stacksWhenNarrow?: boolean;
   sizes?: string;
}) {
   const { failed, imgRef, onError } = useImageLoad(image.url);
   const computedSizes = useBlockImageSizes({ fraction: widthFraction, stacksWhenNarrow });
   const sizes = fixedSizes ?? computedSizes;
   const scale =
      image.scale !== undefined && Number.isFinite(image.scale) && image.scale > 0
         ? image.scale
         : 1;

   return (
      <div className={`relative overflow-hidden rounded-site ${className}`}>
         {failed ? (
            <ImagePlaceholder />
         ) : (
            <RemoteImage
               ref={imgRef}
               src={image.url}
               alt={alt}
               sizes={sizes}
               onError={onError}
               className="object-contain"
               style={{ transform: `scale(${scale})` }}
            />
         )}
      </div>
   );
}

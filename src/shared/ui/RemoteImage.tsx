'use client';

import Image from 'next/image';
import { useState, type CSSProperties, type Ref } from 'react';
import { isOptimizableImage } from '../config/remoteImages';

interface RemoteImageProps {
   src: string;
   alt: string;
   // 화면에 보이는 폭. 브라우저가 이 폭에 맞는 크기의 사진을 고른다. (예: '(max-width: 768px) 100vw, 400px')
   sizes: string;
   // true: 부모 크기를 꽉 채운다. (부모는 position이 있어야 한다)
   // false: 높이만 style로 정하고 너비는 사진 비율을 따라간다. (로고처럼 사진 비율을 미리 모르는 경우)
   fill?: boolean;
   className?: string;
   style?: CSSProperties;
   ref?: Ref<HTMLImageElement>;
   onError?: () => void;
}

const FILL_STYLE: CSSProperties = {
   position: 'absolute',
   inset: 0,
   width: '100%',
   height: '100%',
};

// 사용자가 올린 사진. 우리 이미지 저장소(CloudFront)의 사진은 next/image로 화면 크기에 맞게 줄여(webp) 받는다.
// 올리기 전 내 컴퓨터 파일(blob)이나 다른 곳의 주소는 줄일 수 없어서 원본을 그대로 보여 준다.
// 줄여 받기에 실패하면(서버 오류 등) 원본 주소로 한 번 더 시도하고, 그것도 실패하면 onError로 알린다.
export function RemoteImage({
   src,
   alt,
   sizes,
   fill = true,
   className,
   style,
   ref,
   onError,
}: RemoteImageProps) {
   const [unoptimizedSrc, setUnoptimizedSrc] = useState<string | null>(null);

   if (isOptimizableImage(src) && unoptimizedSrc !== src) {
      return (
         <Image
            ref={ref}
            src={src}
            alt={alt}
            sizes={sizes}
            className={className}
            style={style}
            onError={() => setUnoptimizedSrc(src)}
            {...(fill ? { fill: true } : { width: 0, height: 0 })}
         />
      );
   }

   return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
         ref={ref}
         src={src}
         alt={alt}
         onError={onError}
         loading="lazy"
         decoding="async"
         className={className}
         style={fill ? { ...FILL_STYLE, ...style } : style}
      />
   );
}

import { Check, Info } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';

interface GuideStepProps {
   step: number;
   title: string;
   summary: string;
   points: ReactNode[];
   // 주의가 필요한 단계에서만 쓰는 안내 상자
   notice?: ReactNode;
   image: string;
   alt: string;
   // 짝수 단계는 데스크톱에서 이미지를 왼쪽에 둔다. (번갈아 보이게)
   reversed: boolean;
}

// 이용 방법의 한 단계. 모바일에서는 글 위, 이미지 아래로 쌓이고 데스크톱에서는 좌우로 나란히 놓인다.
export function GuideStep({
   step,
   title,
   summary,
   points,
   notice,
   image,
   alt,
   reversed,
}: GuideStepProps) {
   return (
      <li
         className={`flex flex-col items-center gap-6 md:gap-12 ${
            reversed ? 'md:flex-row-reverse' : 'md:flex-row'
         }`}
      >
         <div className="w-full md:flex-1">
            <p className="text-brand-orange text-sm font-bold">STEP {step}</p>
            <h3 className="mt-1.5 text-xl font-bold break-keep text-black">{title}</h3>
            <p className="mt-3 text-sm leading-relaxed break-keep text-black/60">{summary}</p>
            <ul className="mt-4 space-y-2.5">
               {points.map((point, index) => (
                  <li key={index} className="flex items-start gap-2.5 text-sm text-black/75">
                     <Check aria-hidden className="text-brand-orange mt-0.5 size-4 shrink-0" />
                     <span className="leading-relaxed break-keep">{point}</span>
                  </li>
               ))}
            </ul>
            {notice && (
               <div className="bg-brand-orange-light mt-5 flex items-start gap-2.5 rounded-xl px-4 py-3.5 text-sm text-black/75">
                  <Info aria-hidden className="text-brand-orange mt-0.5 size-4 shrink-0" />
                  <p className="leading-relaxed break-keep">{notice}</p>
               </div>
            )}
         </div>
         {/* 스크린샷 배경이 페이지 배경(크림색)과 같아서 붙어 보이므로, 연한 주황 판 위에 올려 경계를 만든다. */}
         {/* 이미지는 가로세로 비율(2880x1800)을 지정해, 늦게 떠도 화면이 밀리지 않게 한다. */}
         <div className="bg-brand-orange-light w-full rounded-2xl p-2.5 md:w-[560px] md:shrink-0 md:p-3.5">
            <div className="border-brand-line shadow-card overflow-hidden rounded-xl border bg-white">
               <Image
                  src={image}
                  alt={alt}
                  width={2880}
                  height={1800}
                  sizes="(max-width: 768px) 100vw, 560px"
                  className="h-auto w-full"
               />
            </div>
         </div>
      </li>
   );
}

// 안내 상자 안에서 쓰는 링크. 로그인하지 않았다면 마이페이지가 로그인 화면으로 보낸다.
export function GuideLink({ href, children }: { href: string; children: ReactNode }) {
   return (
      <Link
         href={href}
         className="text-brand-orange cursor-pointer font-bold underline underline-offset-4"
      >
         {children}
      </Link>
   );
}

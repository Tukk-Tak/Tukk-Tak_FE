'use client';

import { Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

// 영상과 대표 이미지는 public/videos에 둔다. 영상을 바꿀 때는 파일 이름의 버전을 올린다.
// (브라우저가 같은 이름의 예전 영상을 기억하고 있을 수 있어서)
// 대표 이미지는 영상의 1초 장면이다. 첫 장면은 빈 화면이라 가게 화면이 다 보이는 장면을 골랐다.
const HERO_VIDEO = '/videos/hero-v4.mp4';
const HERO_POSTER = '/videos/hero-v4.jpg';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

// 서비스 사용 모습을 보여 주는 장식용 영상 카드. 좁은 화면(lg 미만)에서는 글 아래에 꽉 찬 너비로 쌓인다.
export function HeroPreviewCard() {
   const videoRef = useRef<HTMLVideoElement>(null);
   const [playing, setPlaying] = useState(false);

   // 움직임 줄이기 설정이 꺼져 있을 때만 저절로 재생한다. (켜져 있으면 대표 이미지를 보여 주고, 버튼으로 틀 수 있다.)
   useEffect(() => {
      if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
      // 브라우저가 자동 재생을 막으면 대표 이미지가 그대로 보이고, 버튼으로 틀 수 있다.
      videoRef.current?.play().catch(() => {});
   }, []);

   const toggle = () => {
      const video = videoRef.current;
      if (!video) return;
      if (video.paused) video.play().catch(() => {});
      else video.pause();
   };

   return (
      <div className="border-brand-line rounded-card shadow-card relative aspect-14/9 w-full overflow-hidden border bg-white lg:w-[46%]">
         {/* 장식이라 스크린 리더에서는 숨긴다. 소리가 없고, 5초가 넘게 반복되므로 멈춤 버튼을 둔다. */}
         <video
            ref={videoRef}
            aria-hidden
            src={HERO_VIDEO}
            poster={HERO_POSTER}
            muted
            loop
            playsInline
            preload="none"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            className="size-full object-cover"
         />
         <button
            type="button"
            onClick={toggle}
            aria-label={playing ? '소개 영상 멈추기' : '소개 영상 재생하기'}
            className="border-brand-line text-brand-brown focus-visible:ring-brand-orange absolute right-4 bottom-4 flex size-9 cursor-pointer items-center justify-center rounded-full border bg-white/90 shadow-card transition-colors outline-none hover:bg-white focus-visible:ring-2"
         >
            {playing ? (
               <Pause aria-hidden className="size-4" />
            ) : (
               <Play aria-hidden className="size-4" />
            )}
         </button>
      </div>
   );
}

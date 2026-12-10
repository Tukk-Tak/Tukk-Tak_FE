'use client';

import { Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

// 영상과 대표 이미지는 public/videos에 둔다. 영상을 바꿀 때는 파일 이름의 버전을 올린다.
// (next.config.ts에서 /videos를 1년 동안 캐시하게 해 두어서, 같은 이름에 덮어쓰면 다녀간 사람은 예전 영상을 본다.)
// 대표 이미지는 영상의 1초 장면이다. 첫 장면은 빈 화면이라 가게 화면이 다 보이는 장면을 골랐다.
const HERO_VIDEO = '/videos/hero-v4.mp4';
const HERO_POSTER = '/videos/hero-v4.jpg';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
// 영상이 이만큼 보이면 화면에 들어온 것으로 본다.
const VISIBLE_RATIO = 0.25;

// 데이터 절약 모드인지. 지원하지 않는 브라우저(사파리·파이어폭스)에서는 꺼진 것으로 본다.
function prefersSaveData() {
   const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
   return connection?.saveData === true;
}

// 서비스 사용 모습을 보여 주는 장식용 영상 카드. 좁은 화면(lg 미만)에서는 글 아래에 꽉 찬 너비로 쌓인다.
// 영상은 preload="none"이라 재생하기 전에는 받지 않는다. 그동안은 대표 이미지만 보인다.
export function HeroPreviewCard() {
   const videoRef = useRef<HTMLVideoElement>(null);
   const [playing, setPlaying] = useState(false);
   // 화면에 보일 때 재생할지. 처음에는 저절로 재생해도 되는지로 정하고, 사용자가 버튼을 누르면 그 선택을 따른다.
   const wantPlayRef = useRef(false);

   // 화면에 보이는 동안만 재생한다. 벗어나면 멈춰서, 안 보는 동안 영상을 받거나 그리지 않게 한다.
   // 움직임 줄이기 설정이나 데이터 절약 모드가 켜져 있으면 저절로 재생하지 않는다. (대표 이미지만 보이고, 버튼으로 틀 수 있다.)
   useEffect(() => {
      const video = videoRef.current;
      if (!video) return;
      wantPlayRef.current = !window.matchMedia(REDUCED_MOTION_QUERY).matches && !prefersSaveData();

      const observer = new IntersectionObserver(
         ([entry]) => {
            if (!entry) return;
            // 기준(25%)을 넘나들 때마다 알림이 오지만, isIntersecting은 조금만 보여도 true라 비율을 함께 본다.
            // 25% 이상 보일 때만 재생하고, 그보다 덜 보이면 멈춘다.
            // 브라우저가 자동 재생을 막으면 대표 이미지가 그대로 보이고, 버튼으로 틀 수 있다.
            const visible = entry.isIntersecting && entry.intersectionRatio >= VISIBLE_RATIO;
            if (visible) {
               if (wantPlayRef.current) video.play().catch(() => {});
            } else if (!video.paused) {
               video.pause();
            }
         },
         { threshold: VISIBLE_RATIO },
      );
      observer.observe(video);
      return () => observer.disconnect();
   }, []);

   const toggle = () => {
      const video = videoRef.current;
      if (!video) return;
      // 직접 멈춘 영상은 다시 화면에 들어와도 저절로 재생하지 않는다.
      wantPlayRef.current = video.paused;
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

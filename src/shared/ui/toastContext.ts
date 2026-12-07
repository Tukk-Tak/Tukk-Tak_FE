'use client';

import { createContext, useContext } from 'react';

// success: 성공(체크·초록) / error: 실패(경고·빨강) / info: 알림(종·주황)
export type ToastTone = 'success' | 'error' | 'info';

// 토스트 안의 주황 글자 버튼. (예: 다시 시도, 보러 가기) 누르면 동작한 뒤 토스트가 닫힌다.
// href가 있으면 그 주소로 이동하는 링크가 되고, 없으면 onClick만 하는 버튼이 된다.
export interface ToastAction {
   label: string;
   href?: string;
   onClick?: () => void;
}

export interface ToastOptions {
   tone?: ToastTone;
   // 제목 아래의 흐린 설명
   description?: string;
   action?: ToastAction;
   // 자동으로 사라지기까지의 시간(ms). 기본은 4초이고, 설명이나 버튼이 있으면 6초이다.
   duration?: number;
}

export interface ToastApi {
   // 같은 종류·제목·설명의 토스트가 이미 떠 있으면 새로 쌓지 않고 그 토스트의 시간을 처음부터 다시 센다.
   show: (title: string, options?: ToastOptions) => void;
}

export const ToastContext = createContext<ToastApi | null>(null);

// 하단 중앙에 잠깐 떴다 사라지는 일반 토스트를 띄운다. ToastProvider 안에서만 쓸 수 있다.
export function useToast(): ToastApi {
   const context = useContext(ToastContext);
   if (!context) throw new Error('useToast는 ToastProvider 안에서만 사용할 수 있어요');
   return context;
}

export interface BackgroundToastContent {
   title: string;
   description?: string;
   action?: ToastAction;
}

export interface BackgroundToastApi {
   // 진행 중 토스트(스피너)를 띄우고, 나중에 결과를 알릴 때 쓸 번호를 돌려준다. 진행 중에는 저절로 닫히지 않는다.
   start: (content: BackgroundToastContent) => number;
   // 같은 토스트를 완료·실패로 바꾼다. 사용자가 진행 중 토스트를 닫았더라도 결과는 다시 띄운다.
   succeed: (id: number, content: BackgroundToastContent) => void;
   fail: (id: number, content: BackgroundToastContent) => void;
}

export const BackgroundToastContext = createContext<BackgroundToastApi | null>(null);

// AI 초안 생성, 배포처럼 오래 걸리는 작업의 진행 상태를 오른쪽 위에 보여 준다. 페이지를 옮겨도 유지된다.
export function useBackgroundToast(): BackgroundToastApi {
   const context = useContext(BackgroundToastContext);
   if (!context) throw new Error('useBackgroundToast는 ToastProvider 안에서만 사용할 수 있어요');
   return context;
}

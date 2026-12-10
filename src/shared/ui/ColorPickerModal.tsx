'use client';

import dynamic from 'next/dynamic';

// 색 고르기 모달. 색 고르기 라이브러리(react-colorful)는 모달을 처음 열 때 받는다.
// 이 모달은 버튼을 눌러야 열리므로, 화면을 처음 열 때 받는 코드에서 빼 둔다.
// 처음 여는 순간 아주 잠깐(받는 동안) 아무것도 보이지 않다가 모달이 뜬다. 두 번째부터는 바로 뜬다.
export const ColorPickerModal = dynamic(
   () => import('./ColorPickerModalBody').then((module) => module.ColorPickerModalBody),
   { ssr: false },
);

export type { ColorPickerModalProps } from './ColorPickerModalBody';

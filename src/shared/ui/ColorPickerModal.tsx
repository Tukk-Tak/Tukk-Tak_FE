'use client';

import dynamic from 'next/dynamic';
import { useId } from 'react';
import { CHUNK_LOAD_FAILED_MESSAGE, isChunkLoadError } from '../lib/chunkLoadError';
import { Button } from './Button';
import type { ColorPickerModalProps } from './ColorPickerModalBody';
import { Modal } from './Modal';

// 색 고르기 코드를 받지 못했을 때 모달 자리에 보여 준다.
// 자동으로 새로고침하지 않는다. (에디터에서 저장하지 않은 작업이 사라질 수 있어서)
function ColorPickerUnavailable({ title, onClose }: ColorPickerModalProps) {
   const titleId = useId();
   return (
      <Modal titleId={titleId} onClose={onClose} className="max-w-xs">
         <div className="px-6 py-7">
            <h2 id={titleId} className="text-lg font-bold text-brand-brown">
               {title}
            </h2>
            <p role="alert" className="mt-3 text-sm whitespace-pre-line text-black/60">
               {CHUNK_LOAD_FAILED_MESSAGE}
            </p>
            <Button variant="outline" size="form" onClick={onClose} className="mt-6 w-full">
               닫기
            </Button>
         </div>
      </Modal>
   );
}

// 색 고르기 모달. 색 고르기 라이브러리(react-colorful)는 모달을 처음 열 때 받는다.
// 이 모달은 버튼을 눌러야 열리므로, 화면을 처음 열 때 받는 코드에서 빼 둔다.
// 처음 여는 순간 아주 잠깐(받는 동안) 아무것도 보이지 않다가 모달이 뜬다. 두 번째부터는 바로 뜬다.
// 화면을 열어 둔 사이 새 버전이 배포됐거나 통신이 잠깐 끊겨 받지 못하면, 오류 화면 대신 새로고침 안내를 보여 준다.
export const ColorPickerModal = dynamic<ColorPickerModalProps>(
   () =>
      import('./ColorPickerModalBody').then(
         (module) => module.ColorPickerModalBody,
         (error: unknown) => {
            if (isChunkLoadError(error)) return ColorPickerUnavailable;
            throw error;
         },
      ),
   { ssr: false },
);

export type { ColorPickerModalProps } from './ColorPickerModalBody';

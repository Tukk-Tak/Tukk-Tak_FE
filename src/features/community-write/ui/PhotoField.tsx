'use client';

import { TriangleAlert, Upload } from 'lucide-react';
import { useId, useRef, useState, type ChangeEvent, type DragEvent, type ReactNode } from 'react';
import { formatFileSize } from '@/shared/lib/formatFileSize';
import { useDelayedFlag } from '@/shared/lib/useDelayedFlag';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import type { usePhotoPicker } from '../model/usePhotoPicker';
import { PHOTO_MAX_BYTES, PHOTO_ORIGINAL_MAX_BYTES } from '../model/validation';

interface PhotoFieldProps {
   photo: ReturnType<typeof usePhotoPicker>;
   disabled: boolean;
}

const MB = 1024 * 1024;
// 고를 수 있는 원본 크기. 고른 사진은 줄여서 올리므로 안내에는 이 값을 쓴다.
const ORIGINAL_MAX_MB = PHOTO_ORIGINAL_MAX_BYTES / MB;
const UPLOAD_MAX_MB = PHOTO_MAX_BYTES / MB;

const ERROR_TITLE = {
   type: 'JPG, PNG 파일만 올릴 수 있어요.',
   size: `파일이 너무 커요. ${ORIGINAL_MAX_MB}MB 이하의 사진을 올려주세요.`,
   compressedSize: `사진을 줄여도 ${UPLOAD_MAX_MB}MB가 넘어요. 다른 사진을 올려주세요.`,
} as const;

// 사진을 줄이는 데 이보다 오래 걸리면 안내를 보여 준다.
const PREPARING_NOTICE_DELAY_MS = 1000;

// 사진을 올릴 수 없을 때 보여 주는 경고 영역. (형식·용량 오류)
function PhotoProblem({
   title,
   detail,
   children,
}: {
   title: string;
   detail: string;
   children: ReactNode;
}) {
   return (
      <div
         role="alert"
         className="flex flex-col items-center gap-1 rounded-xl border border-dashed border-state-error bg-brand-orange-light/60 px-4 py-6 text-center"
      >
         <TriangleAlert aria-hidden className="size-6 text-state-error" />
         <p className="mt-1 text-xs font-bold text-brand-brown">{title}</p>
         <p className="max-w-full truncate text-xs text-black/50">{detail}</p>
         <div className="mt-2 flex flex-wrap justify-center gap-2">{children}</div>
      </div>
   );
}

// 대표 사진 한 장을 고르는 영역. 상태는 다음과 같다.
// 비어 있음 → 선택함(미리보기, 교체·삭제 가능). 올릴 수 없는 파일(형식·용량)은 경고로 보여 준다.
// 사진은 고르는 즉시 올라가지 않고, 글을 등록할 때 글과 함께 한 번에 올라간다.
// 영역을 누르거나 파일을 끌어다 놓아서 고를 수 있다.
export function PhotoField({ photo, disabled }: PhotoFieldProps) {
   const inputId = useId();
   const inputRef = useRef<HTMLInputElement>(null);
   const [dragging, setDragging] = useState(false);
   // 사진은 보통 금방 줄어들어서, 오래 걸릴 때만 안내한다. (등록 버튼은 줄이는 동안 늘 잠긴다.)
   const showPreparing = useDelayedFlag(photo.preparing, PREPARING_NOTICE_DELAY_MS);

   const openPicker = () => inputRef.current?.click();

   const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) void photo.select(file);
      // 같은 파일을 다시 골라도 변경으로 인식되게 비운다.
      event.target.value = '';
   };

   const handleDrop = (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setDragging(false);
      if (disabled) return;
      // 한 장만 올릴 수 있으므로 여러 장을 놓아도 첫 번째만 쓴다.
      const file = event.dataTransfer.files[0];
      if (file) void photo.select(file);
   };

   return (
      <FormField label="사진" htmlFor={inputId} required>
         <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept="image/jpeg,image/png"
            disabled={disabled}
            onChange={handleChange}
            className="sr-only"
         />

         <div
            onDragOver={(event) => {
               event.preventDefault();
               if (!disabled) setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
         >
            {photo.error ? (
               <PhotoProblem
                  title={ERROR_TITLE[photo.error.code]}
                  detail={`선택한 파일 ${
                     photo.error.code === 'type'
                        ? photo.error.name
                        : formatFileSize(photo.error.size)
                  }`}
               >
                  <Button variant="outline" size="field" disabled={disabled} onClick={openPicker}>
                     다른 사진 선택
                  </Button>
               </PhotoProblem>
            ) : photo.previewUrl ? (
               <div className="flex flex-col gap-4 rounded-xl border border-brand-line p-4 sm:flex-row sm:items-center">
                  {/* 내 컴퓨터의 파일을 가리키는 임시 주소(blob)라 next/image를 쓰지 않는다. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                     src={photo.previewUrl}
                     alt="선택한 대표 사진 미리보기"
                     className="aspect-3/2 w-full rounded-lg object-cover sm:w-48"
                  />
                  <div className="min-w-0">
                     <p className="text-xs font-bold text-black">대표 사진</p>
                     <p className="mt-1 text-xs text-black/50">제목 아래 가장 위에 보여요.</p>
                     <p className="mt-1 truncate text-xs text-black/40">
                        {photo.file?.name} · {photo.file ? formatFileSize(photo.file.size) : ''}
                     </p>
                     <div className="mt-3 flex items-center gap-3">
                        <Button
                           variant="outline"
                           size="field"
                           disabled={disabled}
                           onClick={openPicker}
                        >
                           사진 교체
                        </Button>
                        <button
                           type="button"
                           disabled={disabled}
                           onClick={photo.remove}
                           className="cursor-pointer text-sm text-black/40 hover:text-black hover:underline disabled:cursor-not-allowed"
                        >
                           사진 삭제
                        </button>
                     </div>
                  </div>
               </div>
            ) : (
               <button
                  type="button"
                  disabled={disabled}
                  onClick={openPicker}
                  className={`flex w-full cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-10 text-center transition-colors disabled:cursor-not-allowed ${
                     dragging
                        ? 'border-brand-orange bg-brand-orange-light/60'
                        : 'border-brand-line hover:bg-brand-orange-light/30'
                  }`}
               >
                  <span className="flex items-center gap-1.5 text-xs font-bold text-brand-brown">
                     <Upload aria-hidden className="size-3.5" />
                     사진 1장을 올려주세요
                  </span>
                  <span className="text-xs text-black/40">
                     제목 아래 가장 위에 보여요 · JPG·PNG, 최대 {ORIGINAL_MAX_MB}MB
                  </span>
               </button>
            )}
         </div>
         {/* 줄이기가 오래 걸리면 등록 버튼이 잠긴 이유를 알려 준다. */}
         <p role="status" className="mt-2 text-xs text-black/50 empty:hidden">
            {showPreparing ? '사진을 준비하고 있어요…' : ''}
         </p>
      </FormField>
   );
}

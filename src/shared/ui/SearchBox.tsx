'use client';

import { Search, X } from 'lucide-react';
import { useRef, type ReactNode } from 'react';
import { Input, type InputProps } from './Input';

interface SearchBoxProps extends Omit<InputProps, 'type' | 'value' | 'onSubmit' | 'className'> {
   label: string; // 화면 읽기 프로그램이 읽는 이름
   value: string;
   onSubmit: () => void; // Enter를 눌렀을 때
   onClear: () => void; // X를 눌렀을 때
   className?: string;
   children?: ReactNode; // 입력 아래에 붙는 것(오류 문구, 안내 상자 등)
}

// 검색창의 겉모양: 왼쪽 돋보기(장식), 입력, 지우기(X) 버튼.
// 입력값과 "언제 무엇을 검색할지"는 쓰는 쪽이 정한다.
export function SearchBox({
   label,
   value,
   onSubmit,
   onClear,
   className = '',
   children,
   ...inputProps
}: SearchBoxProps) {
   const formRef = useRef<HTMLFormElement>(null);

   return (
      <form
         ref={formRef}
         role="search"
         onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
         }}
         className={`relative ${className}`}
      >
         {/* 돋보기와 X는 입력 칸의 가운데에 맞춘다. (아래에 오류 문구가 붙어도 자리가 그대로이다) */}
         <div className="relative">
            <Search
               aria-hidden
               className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-black/40"
            />
            <Input
               type="search"
               enterKeyHint="search"
               autoComplete="off"
               aria-label={label}
               value={value}
               {...inputProps}
               // 브라우저가 그리는 X는 숨기고, 아래에서 직접 그린다.
               className="pr-10 pl-11 [&::-webkit-search-cancel-button]:hidden"
            />
            {value && (
               <button
                  type="button"
                  aria-label="검색어 지우기"
                  onClick={() => {
                     onClear();
                     // X 버튼은 사라지므로 포커스를 입력 칸으로 돌려준다.
                     formRef.current?.querySelector('input')?.focus();
                  }}
                  className="absolute top-1/2 right-3 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-black/50 hover:bg-black/5 hover:text-black"
               >
                  <X className="size-4" aria-hidden />
               </button>
            )}
         </div>
         {children}
      </form>
   );
}

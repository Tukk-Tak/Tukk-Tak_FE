import type { EditorMode } from '../types';

const MODES: { value: EditorMode; label: string }[] = [
   { value: 'edit', label: '편집' },
   { value: 'preview', label: '미리보기' },
];

export function ModeToggle({
   mode,
   onModeChange,
   disabled = false,
}: {
   mode: EditorMode;
   onModeChange: (mode: EditorMode) => void;
   // AI 초안을 확인하는 동안처럼 모드를 바꿀 수 없을 때
   disabled?: boolean;
}) {
   return (
      <div role="group" aria-label="보기 모드" className="bg-field-disabled flex rounded-md p-1">
         {MODES.map(({ value, label }) => (
            <button
               key={value}
               type="button"
               aria-pressed={mode === value}
               disabled={disabled}
               onClick={() => onModeChange(value)}
               className={`cursor-pointer disabled:cursor-not-allowed rounded-md px-5 py-2 text-[15px] transition-colors ${
                  mode === value
                     ? 'bg-white font-medium text-black shadow-sm'
                     : 'font-medium text-[#A6A09B]'
               }`}
            >
               {label}
            </button>
         ))}
      </div>
   );
}

import type { MouseEvent, ReactNode } from 'react';
import { useEditorSelection } from '@/features/editor-selection';
import { ScrollArea } from '@/shared/ui/ScrollArea';
import type { DeviceKind } from '../types';
import { CanvasInfoBar } from './CanvasInfoBar';
import { DeviceToggle } from './DeviceToggle';
import { ScaledFrame } from './ScaledFrame';

const DEVICE_WIDTH: Record<DeviceKind, number> = { pc: 1440, mobile: 390 };

// 격자 배경. 32px 칸마다 옅은 가는 선(1px)을 긋고, 5칸(160px)마다 진한 굵은 선(2px)을 겹친다.
// 선 색은 tokens.css 의 --color-brand-grid 이다. 굵기만 다르면 구분이 안 되어서, 가는 선은 색도 옅게 한다.
// 위의 두 줄이 굵은 선, 아래 두 줄이 가는 선이다.
const GRID_CLASS =
   'bg-[linear-gradient(var(--color-brand-grid)_2px,transparent_2px),linear-gradient(90deg,var(--color-brand-grid)_2px,transparent_2px),linear-gradient(color-mix(in_srgb,var(--color-brand-grid)_45%,transparent)_1px,transparent_1px),linear-gradient(90deg,color-mix(in_srgb,var(--color-brand-grid)_45%,transparent)_1px,transparent_1px)] bg-[length:160px_160px,160px_160px,32px_32px,32px_32px]';

interface EditorCanvasProps {
   device: DeviceKind;
   onDeviceChange: (device: DeviceKind) => void;
   siteName: string;
   // 캔버스 왼쪽 위 안내 문구. 없으면 기기와 폭을 보여 준다.
   infoLabel?: string;
   // true이면 사이트를 기기 폭으로 줄이지 않고 가운데 한 줄로 그대로 놓는다. (만드는 중 안내처럼 사이트가 아닌 내용용)
   plain?: boolean;
   children: ReactNode;
}

// 왼쪽 캔버스. 사이트 길이가 길면 이 영역 안에서만 세로로 스크롤되고, 안내와 기기 전환은 그 위에 떠 있다.
export function EditorCanvas({
   device,
   onDeviceChange,
   siteName,
   infoLabel,
   plain = false,
   children,
}: EditorCanvasProps) {
   const { selectedId, clear } = useEditorSelection();

   // 블록이 아닌 빈 곳(사이트 바깥 배경, 블록 사이의 빈 공간)을 누르면 선택을 해제한다.
   const clearOnBackground = (event: MouseEvent<HTMLDivElement>) => {
      if (selectedId && !(event.target as Element).closest('[data-editable-block]')) clear();
   };

   return (
      <div className="relative min-w-0 flex-1 bg-brand-orange-light">
         {/* 격자는 스크롤되지 않고 영역에 고정된다. (스크롤 영역은 안쪽에 둔다.) */}
         <div className={`absolute inset-0 ${GRID_CLASS}`}>
            <ScrollArea className="size-full" contentClassName="flex min-h-full flex-col">
               <div className="flex-1 px-8 pt-16 pb-28" onClick={clearOnBackground}>
                  {plain ? (
                     <div className="mx-auto w-full max-w-205">{children}</div>
                  ) : (
                     <ScaledFrame width={DEVICE_WIDTH[device]}>{children}</ScaledFrame>
                  )}
               </div>
            </ScrollArea>
         </div>
         <CanvasInfoBar device={device} siteName={siteName} label={infoLabel} />
         {/* 기기 폭이 적용되지 않는 내용에서는 눌러도 바뀌는 것이 없어서 꺼 둔다. */}
         <DeviceToggle device={device} onDeviceChange={onDeviceChange} disabled={plain} />
      </div>
   );
}

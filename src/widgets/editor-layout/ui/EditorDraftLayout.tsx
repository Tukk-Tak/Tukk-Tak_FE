'use client';

import { useState, type ReactNode } from 'react';
import { LockedEditorHeader } from '@/features/editor-header';
import { EditorSelectionProvider } from '@/features/editor-selection';
import type { DeviceKind } from '../types';
import { DraftPanelPlaceholder } from './DraftPanelPlaceholder';
import { EditorCanvas } from './EditorCanvas';

interface EditorDraftLayoutProps {
   // 상단 바 아래에 붙는 안내 바(초안 완성, 실패). 없으면 붙이지 않는다.
   topBar?: ReactNode;
   // 상단 바의 저장 버튼 옆 안내 문구
   headerNotice?: string;
   siteName: string;
   // 캔버스 왼쪽 위 안내 문구. 없으면 기기와 폭을 보여 준다.
   infoLabel?: string;
   // true이면 캔버스 내용을 기기 폭으로 줄이지 않고 그대로 놓는다. (만드는 중 안내 카드)
   plainCanvas?: boolean;
   // 오른쪽 패널에 보여 줄 안내와, 초안을 만드는 중인지
   panelMessage: string;
   generating: boolean;
   children: ReactNode;
}

// AI 초안을 확인하는 화면의 틀. 에디터와 같은 모양이지만 편집은 꺼져 있다. (상단 바, 캔버스, 오른쪽 패널)
// 초안을 적용하면 이 틀을 내려놓고 진짜 에디터(EditorLayout)로 바뀐다.
export function EditorDraftLayout({
   topBar,
   headerNotice,
   siteName,
   infoLabel,
   plainCanvas = false,
   panelMessage,
   generating,
   children,
}: EditorDraftLayoutProps) {
   const [device, setDevice] = useState<DeviceKind>('pc');

   return (
      // 확인 화면에서는 블록을 고를 수 없다.
      <EditorSelectionProvider enabled={false}>
         <div className="flex h-full flex-col">
            <LockedEditorHeader notice={headerNotice} />
            {topBar}
            <div className="flex min-h-0 flex-1">
               <EditorCanvas
                  device={device}
                  onDeviceChange={setDevice}
                  siteName={siteName}
                  infoLabel={infoLabel}
                  plain={plainCanvas}
               >
                  {children}
               </EditorCanvas>
               <DraftPanelPlaceholder message={panelMessage} loading={generating} />
            </div>
         </div>
      </EditorSelectionProvider>
   );
}

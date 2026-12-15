'use client';

import { usePathname } from 'next/navigation';
import { useState } from 'react';
import type { SiteContent } from '@/entities/site';
import { useMemberEntry } from '@/entities/user/model/useMemberEntry';
import { EditorLoading } from './EditorLoading';
import { EditorScreen } from './EditorScreen';
import { SavedSiteEditor } from './SavedSiteEditor';

// 아직 저장하지 않은 새 사이트의 에디터. 로그인해야 들어올 수 있다.
export function NewSiteEditor({ initialSite }: { initialSite: SiteContent }) {
   const pathname = usePathname();
   const { entered } = useMemberEntry();
   // 최초 저장 뒤에는 주소만 /editor/{siteId}로 바뀐다. 그 주소로 뒤로 가기를 하면 처음의 새 화면이 되살아나서
   // 저장한 내용이 아닌 처음 내용이 보이고, 다시 저장하면 사이트가 하나 더 생긴다.
   // 그래서 화면이 뜨는 시점의 주소가 이미 저장된 사이트라면 서버에서 불러온다.
   const [savedId] = useState(() => /^\/editor\/(\d+)$/.exec(pathname)?.[1]);

   if (savedId) return <SavedSiteEditor siteId={Number(savedId)} />;
   if (!entered) return <EditorLoading label="에디터를 준비하는 중이에요" />;
   return <EditorScreen siteId={null} initialSite={initialSite} />;
}

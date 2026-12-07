'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useSiteList, type SiteContent } from '@/entities/site';
import { useSession } from '@/entities/user/model/useSession';
import { Button } from '@/shared/ui/Button';
import { setSiteQuota } from '../model/siteQuotaStore';
import { AiDraftCard } from './AiDraftCard';
import { MySitesEmpty } from './MySitesEmpty';
import { MySitesSkeleton } from './MySitesSkeleton';
import { SiteCard } from './SiteCard';
import { SiteFilterTabs, type SiteFilter } from './SiteFilterTabs';

// 고른 상태에 카드가 없을 때의 안내. 전체가 비면 MySitesEmpty를 보여 준다.
const FILTER_EMPTY_TEXT: Record<SiteFilter, string> = {
   all: '아직 만든 사이트가 없어요.',
   published: '배포한 사이트가 없어요.',
   draft: '저장 중인 사이트가 없어요.',
};

interface MySitesViewProps {
   // 썸네일은 다른 위젯(site-renderer)이 그려서, 그리는 방법을 쓰는 쪽에서 받는다.
   renderThumbnail: (content: SiteContent | null) => ReactNode;
}

function MySitesContent({ renderThumbnail }: MySitesViewProps) {
   const { state, retry, removeSite } = useSiteList();
   const [filter, setFilter] = useState<SiteFilter>('all');

   // 머리말의 개수 표시가 같은 값을 보여 주게 알린다. 이 화면을 떠나면 비운다.
   const list = state.status === 'ready' ? state.list : null;
   useEffect(() => {
      setSiteQuota(list);
   }, [list]);
   useEffect(() => () => setSiteQuota(null), []);

   if (state.status === 'loading') return <MySitesSkeleton />;

   if (state.status === 'error') {
      return (
         <div role="alert" className="flex flex-col items-center px-4 py-20 text-center">
            <p className="text-sm text-black/60">{state.error.message}</p>
            <Button variant="outline" size="field" onClick={retry} className="mt-5">
               다시 시도
            </Button>
         </div>
      );
   }

   const { sites, aiDrafts } = state.list;
   if (sites.length === 0 && aiDrafts.length === 0) return <MySitesEmpty />;

   const published = sites.filter((site) => site.siteStatus === 'PUBLISHED');
   const drafts = sites.filter((site) => site.siteStatus === 'DRAFT');
   // AI 초안은 며칠 뒤 자동으로 지워지므로 "전체"에서 맨 앞에 최신순으로 두고, 저장한 사이트는 서버가 준 순서를 따른다.
   const shownDrafts =
      filter === 'all'
         ? [...aiDrafts].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
         : [];
   const shownSites = { all: sites, published, draft: drafts }[filter];

   return (
      <div className="mt-8">
         <SiteFilterTabs
            value={filter}
            counts={{
               all: sites.length + aiDrafts.length,
               published: published.length,
               draft: drafts.length,
            }}
            onChange={setFilter}
         />
         {shownDrafts.length + shownSites.length === 0 ? (
            <p className="py-16 text-center text-sm text-black/40">{FILTER_EMPTY_TEXT[filter]}</p>
         ) : (
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
               {shownDrafts.map((draft) => (
                  <li key={`draft-${draft.draftId}`} className="flex min-w-0">
                     <AiDraftCard draft={draft} />
                  </li>
               ))}
               {shownSites.map((site) => (
                  <li key={`site-${site.siteId}`} className="flex min-w-0">
                     <SiteCard
                        site={site}
                        thumbnail={renderThumbnail(site.content)}
                        onRemoved={removeSite}
                     />
                  </li>
               ))}
            </ul>
         )}
      </div>
   );
}

// 마이페이지 "내 사이트" 화면의 본문. 로그인 여부는 마이페이지 공용 틀(MypageLayout)이 지킨다.
// 계정별 key를 주어, 다른 탭에서 다른 계정으로 로그인하면 이전 계정의 목록이 남지 않고 새로 불러온다.
export function MySitesView({ renderThumbnail }: MySitesViewProps) {
   const { user } = useSession();
   if (!user) return null;

   return <MySitesContent key={user.nickname} renderThumbnail={renderThumbnail} />;
}
